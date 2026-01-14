/*:
 * @plugindesc Cleaned and Robust Spine Plugin for RPG Maker MV
 * @author 奏ねこま (Refactored)
 * 
 * @param Spine File
 * @type string[]
 * @default []
 * @desc Spine files (*.json) location.
 *
 * @help 
 */
var Imported = Imported || {};
var Makonet = Makonet || {};

const pluginName = 'SpineLoad';
Imported[pluginName] = true;
Makonet[pluginName] = {};

(function() {
    'use strict';

    const $mpi = Makonet[pluginName];
    $mpi.parameters = PluginManager.parameters(pluginName);
    $mpi.spineData = {};
    
    // Global vars referenced in original code (ensure they exist)
    window.Spine_EvName = window.Spine_EvName || [];
    window.SpineLoadFlg = false; 

    // Safe parsing of parameters
    try {
        $mpi.spineFiles = JSON.parse($mpi.parameters['Spine File'] || '[]');
    } catch (e) {
        $mpi.spineFiles = [];
        console.warn("SpineLoad: Failed to parse 'Spine File' parameter. Ensure it is a valid JSON array.");
    }

    //-----------------------------------------------------------------------------
    // Loader Logic
    //-----------------------------------------------------------------------------
    function loadPixiSpine() {
        if (typeof PIXI.spine === 'undefined') {
            const element = document.createElement('script');
            element.type = 'text/javascript';
            element.src = 'js/libs/pixi-spine.js';
            element.onload = loadSpineAssets;
            element.onerror = () => console.error("Failed to load js/libs/pixi-spine.js");
            document.body.appendChild(element);
        } else {
            loadSpineAssets();
        }
    }

    function loadSpineAssets() {
        if ($mpi.spineFiles.length === 0) return;

        const loader = new PIXI.loaders.Loader();
        $mpi.spineFiles.forEach(file => {
            const name = file.replace(/^.*\//, '').replace(/\.json$/, '');
            const path = 'img/spines/' + file.replace(/^\//, '').replace(/\.json$/, '') + '.json';
            
            if (!$mpi.spineData[name]) {
                $mpi.spineData[name] = null; // Reserve key
                loader.add(name, path);
            }
        });

        loader.load((loader, resources) => {
            Object.keys(resources).forEach(key => {
                if (resources[key].spineData) {
                    $mpi.spineData[key] = resources[key].spineData;
                }
            });
            // Retry if any failed (Basic retry logic preserved from original)
            if (Object.keys($mpi.spineData).some(key => !$mpi.spineData[key])) {
                console.log("Retrying Spine load...");
                loader.reset();
                loadSpineAssets();
            }
        });
    }

    loadPixiSpine();

    //-----------------------------------------------------------------------------
    // Mosaic Filter
    //-----------------------------------------------------------------------------
    class MosaicFilter extends PIXI.Filter {
        constructor(size = 10) {
            const fragment = `
                precision mediump float;
                varying vec2 vTextureCoord;
                uniform vec2 size;
                uniform sampler2D uSampler;
                uniform vec4 filterArea;
                vec2 mapCoord(vec2 coord){ coord *= filterArea.xy; coord += filterArea.zw; return coord; }
                vec2 unmapCoord(vec2 coord){ coord -= filterArea.zw; coord /= filterArea.xy; return coord; }
                vec2 pixelate(vec2 coord, vec2 size){ return floor(coord / size) * size; }
                void main(void){
                    vec2 coord = mapCoord(vTextureCoord);
                    coord = pixelate(coord, size);
                    coord = unmapCoord(coord);
                    gl_FragColor = texture2D(uSampler, coord);
                }
            `;
            super(null, fragment);
            this.uniforms.size = [size, size];
        }
    }
    PIXI.filters.MosaicFilter = MosaicFilter;

    //-----------------------------------------------------------------------------
    // Utility Functions
    //-----------------------------------------------------------------------------
    function convertVariables(text) {
        if (typeof text !== 'string') return text;
        return text.replace(/\\v\[(\d+)\]/gi, (_, p1) => $gameVariables.value(parseInt(p1)));
    }

    function parseBool(val) {
        return String(val).toLowerCase() === 'true';
    }

    //-----------------------------------------------------------------------------
    // Core Overrides
    //-----------------------------------------------------------------------------

    // Scene_Boot
    const _Scene_Boot_isReady = Scene_Boot.prototype.isReady;
    Scene_Boot.prototype.isReady = function() {
        const spineReady = Object.keys($mpi.spineData).every(key => !!$mpi.spineData[key]);
        return _Scene_Boot_isReady.apply(this, arguments) && spineReady;
    };

    // Game_Temp
    const _Game_Temp_initialize = Game_Temp.prototype.initialize;
    Game_Temp.prototype.initialize = function() {
        _Game_Temp_initialize.apply(this, arguments);
        this._MSS_Spines = {};
    };

    // Game_Interpreter
    const _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.apply(this, arguments);
        
        const cmd = command.toLowerCase();
        // Helper to get processed args
        const arg = (idx) => convertVariables(args[idx]);
        const argNum = (idx) => Number(arg(idx)) || 0;

        if (cmd === 'showspine') {
            const name = arg(0) || '';
            const animation = arg(1) || '';
            const loop = parseBool(arg(2) || 'true');
            $gameTemp._MSS_SpineActions = [{ name, animation, loop, type: 0 }];
            return;
        }

        // Setup common variables for modification commands
        const id = argNum(0);
        const picture = (id > 0) ? $gameScreen.picture(id) : null;
        
        if (!picture || !picture._MSS_IsSpine) return;

        if (!picture._MSS_SpineActions) picture._MSS_SpineActions = [];
        const actions = picture._MSS_SpineActions;

        switch (cmd) {
            case 'setspineanimation':
            case 'addspineanimation': {
                const animation = arg(1) || '';
                const loop = parseBool(arg(2) || 'true');
                const type = (cmd === 'setspineanimation') ? 0 : 1;
                actions.push({ animation, loop, type });
                break;
            }
            case 'setspinemix':
                actions.push({ 
                    from: arg(1), 
                    to: arg(2), 
                    duration: Number(arg(3)) || 0, 
                    type: 2 
                });
                break;
            case 'setspineskin':
                actions.push({ skin: arg(1), type: 3 });
                break;
            case 'addspineskin':
                actions.push({ skin: arg(1), type: 11 });
                break;
            case 'setspinetimescale':
                actions.push({ timescale: Number(arg(1)) || 1, type: 4 });
                break;
            case 'setspinecolor':
                actions.push({ 
                    color: { 
                        red: argNum(1), green: argNum(2), blue: argNum(3), alpha: argNum(4) 
                    }, 
                    type: 5 
                });
                break;
            case 'setspinemosaic':
                actions.push({ image: arg(1), size: argNum(2) || 1, type: 10 });
                break;
            case 'setspinerandomanimation':
            case 'addspinerandomanimation':
            case 'setspinerandomanimationex':
            case 'addspinerandomanimationex': {
                const animations = arg(1) || '';
                const loop = parseBool(arg(2) || 'true');
                // Calculate type: Base 6 + Add(1) + Ex(2)
                let type = 6;
                if (/^add/.test(cmd)) type += 1;
                if (/ex$/.test(cmd)) type += 2;
                
                actions.push({ animations, loop: (type <= 7) ? loop : false, type });
                break;
            }
        }
    };
    

    // Game_Screen
    const _Game_Screen_showPicture = Game_Screen.prototype.showPicture;
    Game_Screen.prototype.showPicture = function(pictureId, name, origin, x, y, scaleX, scaleY, opacity, blendMode) {
        const spineAnimations = $gameTemp._MSS_SpineActions;
        const finalName = spineAnimations ? '' : name;
        
        _Game_Screen_showPicture.call(this, pictureId, finalName, origin, x, y, scaleX, scaleY, opacity, blendMode);
        
        const picture = this._pictures[this.realPictureId(pictureId)];
        if (spineAnimations) {
            picture._MSS_SpineActions = spineAnimations;
            picture._MSS_IsSpine = true;
            delete $gameTemp._MSS_SpineActions;
        } else {
            picture._MSS_IsSpine = false;
        }
    };

    // ==============================================================================
    // 5. PUBLIC API & COMMANDS
    // ==============================================================================

    window.ShowSpine = function(id, name, anim, loop, x, y) {
        var picture = $gameScreen.picture(id);
        
        // 1. Wake up the picture if it's dead/empty
        if (!picture || !picture.name()) {
            var px = (x === undefined || x === null) ? Graphics.boxWidth / 2 : x;
            var py = (y === undefined || y === null) ? Graphics.boxHeight / 2 : y;
            // Show dummy picture to initialize objects
            $gameScreen.showPicture(id, "", 1, px, py, 100, 100, 255, 0);
            picture = $gameScreen.picture(id);
        } else if (x !== undefined && x !== null) {
            picture._x = x;
            picture._y = y;
        }

        // 2. Set Data
        if (picture) {
            if(picture.ensureSpineData) picture.ensureSpineData();
            picture._spineName = name;
            if (anim) {
                picture.setSpineAnimation(anim, (loop === undefined ? true : loop));
            }
        }
    };

    window.SetSpineAnimation = function(id, anim, loop) {
        var picture = $gameScreen.picture(id);
        if (picture) {
            picture.setSpineAnimation(anim, (loop === undefined ? true : loop));
        }
    };

    window.SetSpineSkin = function(id, skin) {
        var picture = $gameScreen.picture(id);
        if (picture) {
            if(picture.ensureSpineData) picture.ensureSpineData();
            picture._spineSkin = skin;
        }
    };

    window.SetSpineMosaic = function(id, size) {
        var picture = $gameScreen.picture(id);
        if (picture) {
            if(picture.ensureSpineData) picture.ensureSpineData();
            picture._spineMosaic = size;
        }
    };
    
    // Alias helper
    window.Spine = window.ShowSpine;

    //-----------------------------------------------------------------------------
    // Sprite_Picture (Refactored)
    //-----------------------------------------------------------------------------
    
    const _Sprite_Picture_update = Sprite_Picture.prototype.update;
    Sprite_Picture.prototype.update = function() {
        const picture = this.picture();

        // Cleanup if no longer spine or picture removed
        if (!picture || !picture._MSS_IsSpine) {
            this._cleanupSpine();
        }

        // Toggle standard Update vs Spine Update
        const originalUpdate = Sprite.prototype.update;
        if (this._MSS_Spine) {
            // Disable standard sprite update when spine is active to prevent conflicts?
            // (Preserved from original logic, though unusual)
            Sprite.prototype.update = function(){}; 
        }
        
        _Sprite_Picture_update.apply(this, arguments);
        
        if (this._MSS_Spine) {
            Sprite.prototype.update = originalUpdate;
        }
    };

    Sprite_Picture.prototype._cleanupSpine = function() {
        if (this._MSS_Spine) {
            this.removeChild(this._MSS_Spine);
            delete this._MSS_Spine;
        }
        const realId = $gameScreen.realPictureId(this._pictureId);
        if ($gameTemp._MSS_Spines[realId]) {
            delete $gameTemp._MSS_Spines[realId];
        }
        
        const picture = this.picture();
        if (picture) {
            // Clear all custom props
            const props = [
                '_MSS_SpineName', '_MSS_SpineAnimationList', '_MSS_SpineMixList',
                '_MSS_SpineSkin', '_MSS_SpineTimeScale', '_MSS_SpineStart',
                '_MSS_SpinePause', '_MSS_SpineColor', '_MSS_SpineRandomAnimationList',
                '_MSS_SpineMosaicList'
            ];
            props.forEach(p => delete picture[p]);
        }
    };

    // Helper for external player logic (SpinAnimePLayer)
    Sprite_Picture.prototype._applyExternalAction = function(picNo, state, action, isAdd) {
        if (typeof window.SpinAnimePLayer === 'undefined') return false; // Safety check

        let layer = 0;
        let speed = 1;
        let loop = true;
        
        // Find matching config in global player
        const config = window.SpinAnimePLayer.find(p => p._PicNo == picNo && p._MtnName == action.animation);
        
        if (config) {
            loop = config._loopflg;
            layer = config._Slayer;
            speed = config._Speed;
        }

        if (isAdd) {
            state.addAnimation(layer, action.animation, loop, 0); 
            // Note: addAnimation doesn't take speed as 5th arg in standard pixi-spine 3.8+, 
            // but original code had it. Keeping it just in case.
        } else {
            state.setAnimation(layer, action.animation, loop);
            if (state.tracks[layer]) state.tracks[layer].timeScale = speed;
        }
        return true;
    };

    const _Sprite_Picture_updateBitmap = Sprite_Picture.prototype.updateBitmap;
    Sprite_Picture.prototype.updateBitmap = function() {
        _Sprite_Picture_updateBitmap.apply(this, arguments);
        
        const picture = this.picture();
        if (!picture) return;

        // 1. Queue Management
        this._processActionQueue(picture);

        // 2. Initialize Spine Object if needed
        const realPictureId = $gameScreen.realPictureId(this._pictureId);
        
        if (!this._MSS_Spine && picture._MSS_IsSpine && picture._MSS_SpineName) {
            this._initSpineSprite(picture, realPictureId);
        } else if (!this._MSS_Spine && $gameTemp._MSS_Spines[realPictureId]) {
            // Recover from temp
            this._MSS_Spine = $gameTemp._MSS_Spines[realPictureId];
            this.addChild(this._MSS_Spine);
            this._MSS_Spine.state.timeScale = picture._MSS_SpineTimeScale || 1;
        }

        // 3. Time / Pause Management
        if (this._MSS_Spine) {
            if (this._MSS_Spine.state.timeScale === 0) {
                if (!picture._MSS_SpinePause) picture._MSS_SpinePause = performance.now();
            } else {
                if (picture._MSS_SpinePause > 0) {
                    picture._MSS_SpineStart += (performance.now() - picture._MSS_SpinePause);
                    picture._MSS_SpinePause = 0;
                }
            }
        }
    };

    Sprite_Picture.prototype._processActionQueue = function(picture) {
        // Move reserved actions to main queue
        if (picture._MSS_RsvSpineActions) {
            picture._MSS_SpineActions = (picture._MSS_SpineActions || []).concat(picture._MSS_RsvSpineActions);
            picture._MSS_RsvSpineActions = [];
        }

        if (!picture._MSS_SpineActions || picture._MSS_SpineActions.length === 0) return;

        const realPictureId = $gameScreen.realPictureId(this._pictureId);

        // Process all pending actions
        picture._MSS_SpineActions.forEach(action => {
            if (action.name) {
                // Initialize new Spine model
                if (!$mpi.spineData[action.name]) {
                    console.log("ActionResave: Data not ready for " + action.name);
                    if (!picture._MSS_RsvSpineActions) picture._MSS_RsvSpineActions = [];
                    picture._MSS_RsvSpineActions.push(action);
                    return;
                }
                this._resetSpineState(picture, action, realPictureId);
            } else {
                // Modification to existing spine
                if (this._MSS_Spine) {
                    this._processSpineAction(picture, action, realPictureId);
                }
            }
        });

        delete picture._MSS_SpineActions;
    };

    Sprite_Picture.prototype._resetSpineState = function(picture, action, realId) {
        // Reset Picture Props
        picture._MSS_SpineName = action.name;
        picture._MSS_SpineAnimationList = [action];
        picture._MSS_SpineMixList = {};
        picture._MSS_SpineSkin = null;
        picture._MSS_SpineTimeScale = 1;
        picture._MSS_SpineStart = performance.now();
        picture._MSS_SpinePause = 0;
        picture._MSS_SpineColor = null;
        picture._MSS_SpineRandomAnimationList = null;
        picture._MSS_SpineMosaicList = null;

        // Reset Sprite
        if (this._MSS_Spine) this.removeChild(this._MSS_Spine);

        const spineData = $mpi.spineData[action.name];
        this._MSS_Spine = new PIXI.spine.Spine(spineData);
        $gameTemp._MSS_Spines[realId] = this._MSS_Spine;
        
        this._MSS_Spine.skeleton.Mdlname = action.name;

        // Apply initial animation
        this._applyExternalAction(realId, this._MSS_Spine.state, action, false);

        // Apply skin if multiple exist
        if (spineData.skins.length > 1) {
            picture._MSS_SpineSkin = spineData.skins[1].name;
            this._MSS_Spine.skeleton.setSkinByName(picture._MSS_SpineSkin);
        }

        this._setupSpineListeners();
        this.addChild(this._MSS_Spine);
    };

    Sprite_Picture.prototype._processSpineAction = function(picture, action, realId) {
        const state = this._MSS_Spine.state;
        const skeleton = this._MSS_Spine.skeleton;

        switch (action.type) {
            case 0: // Set Animation
                this._applyExternalAction(realId, state, action, false);
                picture._MSS_SpineAnimationList = [action];
                picture._MSS_SpineStart = performance.now();
                picture._MSS_SpinePause = 0;
                picture._MSS_SpineRandomAnimationList = null;
                break;
            case 1: // Add Animation
                this._applyExternalAction(realId, state, action, true);
                picture._MSS_SpineAnimationList.push(action);
                picture._MSS_SpineRandomAnimationList = null;
                break;
            case 2: // Mix
                this._MSS_Spine.spineData.animations.forEach(anim => {
                    if (action.to !== anim.name) {
                        this._MSS_Spine.stateData.setMix(anim.name, action.to, action.duration);
                        picture._MSS_SpineMixList[[anim.name, action.to]] = action;
                    }
                });
                break;
            case 3: // Set Skin
            case 11:
                skeleton.setSkinByName(action.skin);
                if (action.type === 3) skeleton.setSlotsToSetupPose();
                picture._MSS_SpineSkin = action.skin;
                break;
            case 4: // TimeScale
                state.timeScale = action.timescale;
                picture._MSS_SpineTimeScale = action.timescale;
                break;
            case 5: // Color
                this._applyColorFilter(action.color);
                picture._MSS_SpineColor = action.color;
                break;
            case 10: // Mosaic
                this._applyMosaic(realId, action, picture);
                break;
            default: // Random Animations (6-9)
                if (action.type >= 6 && action.type <= 9) {
                    this._processRandomAnimation(picture, action);
                }
                break;
        }
    };

    Sprite_Picture.prototype._applyColorFilter = function(color) {
        const filter = new PIXI.filters.ColorMatrixFilter();
        filter.matrix = [
            color.red, 0, 0, 0, 0,
            0, color.green, 0, 0, 0,
            0, 0, color.blue, 0, 0,
            0, 0, 0, color.alpha, 0
        ];
        this._MSS_Spine.filters = [filter];
    };

    Sprite_Picture.prototype._processRandomAnimation = function(picture, action) {
        const list = [];
        let totalWeight = 0;
        
        action.animations.split(/,/).forEach(animStr => {
            const match = animStr.match(/^(.*?)(?:\((\d+)\))?$/);
            const name = match[1];
            const weight = Number(match[2]) || 1;
            totalWeight += weight;
            list.push({ name, border: totalWeight });
        });

        const rng = Math.random() * totalWeight;
        const selected = list.find(item => item.border > rng);

        if (selected) {
            action.animation = selected.name;
            // Removed raw string to save memory
            // delete action.animations; 

            if ([6, 8].includes(action.type)) {
                this._MSS_Spine.state.setAnimation(0, selected.name, action.loop);
                picture._MSS_SpineAnimationList = [action];
                picture._MSS_SpineStart = performance.now();
                picture._MSS_SpinePause = 0;
            } else {
                this._MSS_Spine.state.addAnimation(0, selected.name, action.loop, 0);
                picture._MSS_SpineAnimationList.push(action);
            }
            picture._MSS_SpineRandomAnimationList = (action.type >= 8) ? list : null;
        }
    };

    Sprite_Picture.prototype._applyMosaic = function(realId, action, picture) {
        const { image, size } = action;
        let applied = false;

        this._MSS_Spine.children.forEach(slot => {
            slot.children.forEach(attachment => {
                if (attachment.region && attachment.region.name === image) {
                    let filters = attachment.filters || [];
                    const existingIdx = filters.findIndex(f => f instanceof MosaicFilter);

                    if (size > 1) {
                        const newFilter = new MosaicFilter(size);
                        if (existingIdx >= 0) {
                            filters[existingIdx] = newFilter;
                            action.index = existingIdx;
                        } else {
                            filters.push(newFilter);
                            action.index = 0;
                        }
                        if (typeof MosOkAdd === 'function') MosOkAdd(realId, image, size);
                        attachment.filters = filters;
                    } else {
                        // Remove
                        if (existingIdx >= 0) filters.splice(existingIdx, 1);
                        attachment.filters = (filters.length > 0) ? filters : null;
                    }
                    applied = true;
                }
            });
        });

        if (!applied && typeof MosErrAdd === 'function') {
            MosErrAdd(realId, image, size);
        }

        const list = picture._MSS_SpineMosaicList || {};
        if (size > 1) list[image] = action; 
        else delete list[image];
        picture._MSS_SpineMosaicList = list;
    };

    Sprite_Picture.prototype._initSpineSprite = function(picture, realId) {
        const spineData = $mpi.spineData[picture._MSS_SpineName];
        if (!spineData) return;

        this._MSS_Spine = new PIXI.spine.Spine(spineData);
        $gameTemp._MSS_Spines[realId] = this._MSS_Spine;

        // Restore state based on calculated time since start
        const trackTime = (picture._MSS_SpinePause - picture._MSS_SpineStart) / 1000;
        let durationTotal = 0;
        
        // Cache animation durations
        const durations = {};
        this._MSS_Spine.spineData.animations.forEach(a => durations[a.name] = a.duration);

        // Replay animations to catch up
        if (picture._MSS_SpineAnimationList) {
            picture._MSS_SpineAnimationList.forEach((anim, index) => {
                if (index === 0) {
                    this._MSS_Spine.state.setAnimation(0, anim.animation, anim.loop);
                } else {
                    this._MSS_Spine.state.addAnimation(0, anim.animation, anim.loop, 0);
                }
                durationTotal += (durations[anim.animation] || 0);
            });
        }

        // Restore Mixes
        if (picture._MSS_SpineMixList) {
            Object.values(picture._MSS_SpineMixList).forEach(mix => {
                try {
                    this._MSS_Spine.stateData.setMix(mix.from, mix.to, mix.duration);
                } catch (e) {}
            });
        }

        // Fast forward
        this._MSS_Spine.state.tracks[0].trackTime = trackTime;
        
        // Skin
        if (picture._MSS_SpineSkin) {
            this._MSS_Spine.skeleton.setSkinByName(picture._MSS_SpineSkin);
        } else {
            this._MSS_Spine.skeleton.setSkinByName("");
        }

        // TimeScale
        this._MSS_Spine.state.timeScale = picture._MSS_SpineTimeScale || 1;

        // Color
        if (picture._MSS_SpineColor) {
            this._applyColorFilter(picture._MSS_SpineColor);
        }

        // Mosaic Restore
        if (picture._MSS_SpineMosaicList) {
            Object.values(picture._MSS_SpineMosaicList)
                .sort((a, b) => a.index - b.index)
                .forEach(action => this._applyMosaic(realId, action, picture));
        }

        this.addChild(this._MSS_Spine);
        this._MSS_Spine.updateTransform(); // Force one update
        
        this._setupSpineListeners();
        
        console.log("Nupu: after Load Spine Restored");
        window.SpineLoadFlg = true;
        this._MSS_Spine.skeleton.Mdlname = picture._MSS_SpineName;
    };

    Sprite_Picture.prototype._setupSpineListeners = function() {
        if (!this._MSS_Spine) return;
        this._MSS_Spine.state.addListener({
            event: this.onSpineEvent.bind(this),
            complete: this.onSpineComplete.bind(this)
        });
    };

    Sprite_Picture.prototype.onSpineEvent = function(trackEntry, event) {
        if (window.Spine_EvName) window.Spine_EvName.push(event.data.name);

        if (!event.audioData) {
            // Process raw event data only once
            const data = this._parseAudioEvent(event);
            event.audioData = data;
        }

        const audio = event.audioData;
        if (audio.path) {
            const se = {
                path: audio.path,
                dir: audio.dir,
                name: audio.name,
                volume: audio.volume_id ? $gameVariables.value(audio.volume_id) : audio.volume,
                pan: audio.balance_id ? $gameVariables.value(audio.balance_id) : audio.balance,
                pitch: 100
            };
            AudioManager.playSpineSe(se);
        }
    };

    Sprite_Picture.prototype._parseAudioEvent = function(event) {
        const pathStr = event.data.audioPath ? event.data.audioPath.replace(/\.[^.]+$/, '') : '';
        let dir = '', name = pathStr;
        
        if (pathStr.includes('/')) {
            const index = pathStr.lastIndexOf('/');
            dir = pathStr.substr(0, index);
            name = pathStr.substr(index + 1);
        }

        let volume = (typeof event.volume === 'number') ? event.volume * 100 : 100;
        let balance = (typeof event.balance === 'number') ? event.balance * 100 : 0;
        let volume_id = null;
        let balance_id = null;

        event.stringValue.trim().split(/ *, */).forEach(data => {
            const parts = data.split(/ *: */);
            if (parts.length < 2) return;
            const key = parts[0];
            const val = Number(parts[1]);

            if (key === 'volume') volume_id = val;
            if (key === 'balance') balance_id = val;
        });

        return { path: pathStr, dir, name, volume, balance, volume_id, balance_id };
    };

    Sprite_Picture.prototype.onSpineComplete = function(trackEntry) {
        if (trackEntry.next) return;
        
        const picture = this.picture();
        if (picture && picture._MSS_SpineRandomAnimationList) {
            // Re-trigger random animation logic (Simplified here, just calls the random processor logic again if needed)
            // Note: Original code logic was slightly duplicated here.
            const list = picture._MSS_SpineRandomAnimationList;
            const maxBorder = list[list.length - 1].border;
            const rng = Math.random() * maxBorder;
            const selected = list.find(item => item.border > rng);

            if (selected) {
                this._MSS_Spine.state.setAnimation(0, selected.name, false);
                // Update tracker
                picture._MSS_SpineAnimationList = [ { animation: selected.name, loop: false } ]; 
                picture._MSS_SpineStart = performance.now();
                picture._MSS_SpinePause = 0;
            }
        }
    };

    //-----------------------------------------------------------------------------
    // Cleanup
    //-----------------------------------------------------------------------------
    const _Scene_Base_terminate = Scene_Base.prototype.terminate;
    Scene_Base.prototype.terminate = function() {
        _Scene_Base_terminate.apply(this, arguments);
        
        // Stop all spines
        if ($gameTemp && $gameTemp._MSS_Spines) {
            Object.values($gameTemp._MSS_Spines).forEach(spine => {
                if(spine && spine.state) spine.state.timeScale = 0;
            });
        }

        // Force update on pictures to trigger cleanup logic in Sprite_Picture.update
        if (this._spriteset && this._spriteset._pictureContainer) {
            this._spriteset._pictureContainer.children.forEach(sprite => {
                if (sprite instanceof Sprite_Picture) {
                    const pic = sprite.picture();
                    if (pic && pic._MSS_IsSpine) sprite.update();
                }
            });
        }
    };

    //-----------------------------------------------------------------------------
    // Audio Manager Extensions
    //-----------------------------------------------------------------------------
    AudioManager.playSpineSe = function(se) {
        if (!se.name) return;
        this.loadSpineSe(se);
        
        for (let i = 0; i < this._staticBuffers.length; i++) {
            const buffer = this._staticBuffers[i];
            if (buffer._reservedSeName === se.path) {
                buffer.stop();
                this.updateSeParameters(buffer, se);
                buffer.play(false);
                break;
            }
        }
    };

    AudioManager.loadSpineSe = function(se) {
        // Warning: isStaticSe is not standard MV. Assuming it exists in context or provided by another plugin.
        // If not, this check should be: if (this._staticBuffers.some(b => b._reservedSeName === se.path)) return;
        const exists = this._staticBuffers.some(b => b._reservedSeName === se.path);

        if (se.name && !exists) {
            const folder = se.dir ? 'se/' + se.dir : 'se';
            const buffer = this.createBuffer(folder, se.name);
            buffer._reservedSeName = se.path;
            this._staticBuffers.push(buffer);
            if (this.shouldUseHtml5Audio()) {
                Html5Audio.setStaticSe(buffer._url);
            }
        }
    };

})();