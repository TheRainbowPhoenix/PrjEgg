/*:
 * @plugindesc [MV/Pixi4] Professional Spine 3.8 Integration.
 * @author Phoebe
 *
 * @param Spine Files
 * @type string[]
 * @default []
 * @desc List of Spine JSON files to preload (e.g., "hero.json"). Files must be in img/spines/.
 * 
 * @help
 * ============================================================================
 * Spine Controller (Pixi 4 / RPG Maker MV Edition)
 * ============================================================================
 * 
 * 1. Installation:
 *    - Requires 'pixi-spine.js' (for Spine 3.8) loaded before this plugin.
 *    - Place assets (.json, .atlas, .png) in: /img/spines/
 * 
 * 2. Usage (Script Calls):
 *    ShowSpine(1, "hero", "idle", true, 400, 600);
 *    SetSpineAnimation(1, "attack", false);
 *    SetSpineSkin(1, "armor_heavy");
 * 
 * 3. Plugin Commands:
 *    ShowSpine [Id] [Name] [Anim] [Loop]
 *    SetSpineAnimation [Id] [Anim] [Loop]
 *    SetSpineSkin [Id] [Skin]
 * 
 * SCRIPT CALLS:
 * window.ShowSpine(picId, filename, animName, loop, x, y);
 * window.SetSpineAnimation(picId, animName, loop);
 * window.SetSpineSkin(picId, skinName);
 */

var Imported = Imported || {};
Imported.SpineController = true;

var SpineController = SpineController || {};

(function () {
    'use strict';

    // ==============================================================================
    // CONFIGURATION
    // ==============================================================================
    const parameters = PluginManager.parameters('SpineController');
    const preloadList = eval(parameters['Spine Files'] || '[]');
    const BASE_PATH = 'img/spines/';

    // Global Cache
    SpineController.Cache = {};
    SpineController.isLoaded = false; // Tracks assets
    SpineController.isLibLoaded = false; // Tracks pixi-spine.js

    
    // A. Inject the Library
    (function injectLib() {
        const script = document.createElement('script');
        script.type = 'text/javascript';
        script.src = 'js/libs/pixi-spine.js';
        script.async = false; // Ensure execution order
        document.body.appendChild(script);

        script.onload = function() {
            console.log("[SpineController] Lib loaded. Starting asset load...");
            SpineController.isLibLoaded = true;
            SpineController.loadAssets(); // Start loading assets only after lib is ready
        };

        script.onerror = function() {
            console.error("[SpineController] Failed to load js/libs/pixi-spine.js. Please check the file exists.");
        };
    })();

    // ==============================================================================
    // 1. ASSET LOADING (Pixi 4 Style)
    // ==============================================================================

    SpineController.loadAssets = function(callback) {
        if (preloadList.length === 0) {
            SpineController.isLoaded = true;
            if (callback) callback();
            return;
        }

        const loader = new PIXI.loaders.Loader();

        preloadList.forEach(function(filename) {
            const alias = filename.replace(/\.json$/, '');
            const fullPath = BASE_PATH + filename + '.json';
            
            // Check if already loaded to avoid errors
            if (!loader.resources[alias]) {
                loader.add(alias, fullPath);
            }
        });

        loader.load(function(loader, resources) {
            Object.keys(resources).forEach(function(key) {
                // Spine middleware attaches 'spineData' to the resource
                if (resources[key].spineData) {
                    SpineController.Cache[key] = resources[key].spineData;
                } else if (resources[key].error) {
                    console.error("[SpineController] Error loading: " + key, resources[key].error);
                }
            });
            SpineController.isLoaded = true;
            console.log("[SpineController] Assets Loaded.");
            if (callback) callback();
        });
    };

    // Hook into Scene_Boot to ensure assets load before title screen
    const _Scene_Boot_create = Scene_Boot.prototype.create;
    Scene_Boot.prototype.create = function() {
        _Scene_Boot_create.call(this);
        // Start loading immediately
        SpineController.loadAssets(function() {
            console.log("[SpineController] Assets ready.");
        });
    };

    const _Scene_Boot_isReady = Scene_Boot.prototype.isReady;
    Scene_Boot.prototype.isReady = function() {
        // Wait for Lib AND Assets
        if (!SpineController.isLibLoaded || !SpineController.isLoaded) return false;
        return _Scene_Boot_isReady.call(this);
    };

    // ==============================================================================
    // 2. MOSAIC FILTER (Pixi 4 Compatible)
    // ==============================================================================
    
    function MosaicFilter(size) {
        PIXI.Filter.call(this,
            // Vertex Shader
            "attribute vec2 aVertexPosition;attribute vec2 aTextureCoord;uniform mat3 projectionMatrix;varying vec2 vTextureCoord;void main(void){gl_Position=vec4((projectionMatrix*vec3(aVertexPosition,1.0)).xy,0.0,1.0);vTextureCoord=aTextureCoord;}",
            // Fragment Shader
            "precision mediump float;varying vec2 vTextureCoord;uniform vec2 size;uniform sampler2D uSampler;uniform vec4 filterArea;vec2 mapCoord(vec2 coord){coord*=filterArea.xy;coord+=filterArea.zw;return coord;}vec2 unmapCoord(vec2 coord){coord-=filterArea.zw;coord/=filterArea.xy;return coord;}vec2 pixelate(vec2 coord,vec2 size){return floor(coord/size)*size;}void main(void){vec2 coord=mapCoord(vTextureCoord);coord=pixelate(coord,size);coord=unmapCoord(coord);gl_FragColor=texture2D(uSampler,coord);}"
        );
        this.size = size || 10;
    }

    MosaicFilter.prototype = Object.create(PIXI.Filter.prototype);
    MosaicFilter.prototype.constructor = MosaicFilter;

    Object.defineProperties(MosaicFilter.prototype, {
        size: {
            get: function() { return this.uniforms.size[0]; },
            set: function(value) { this.uniforms.size = [value, value]; }
        }
    });

    // ==============================================================================
    // 3. GAME DATA (Game_Picture Extension)
    // ==============================================================================

    const _Game_Picture_initialize = Game_Picture.prototype.initialize;
    Game_Picture.prototype.initialize = function() {
        _Game_Picture_initialize.call(this);
        this.initSpineData();
    };

    /**
     * Lazy Init: Ensures old saves don't crash the game.
     */
    Game_Picture.prototype.ensureSpineData = function() {
        if (this._spineName === undefined) {
            this.initSpineData();
        }
    };

    Game_Picture.prototype.initSpineData = function() {
        this._spineName = null;
        this._spineSkin = null;
        this._spineTimeScale = 1.0;
        this._spineQueue = []; // Array of commands
        this._spineMixes = [];
        this._spineMosaic = 0;
    };

    Game_Picture.prototype.setSpineAnimation = function(anim, loop, track) {
        this.ensureSpineData();
        track = track || 0;
        this._spineQueue.push({ type: 'set', anim: anim, loop: loop, track: track });
    };

    Game_Picture.prototype.addSpineAnimation = function(anim, loop, delay, track) {
        this.ensureSpineData();
        track = track || 0;
        delay = delay || 0;
        this._spineQueue.push({ type: 'add', anim: anim, loop: loop, delay: delay, track: track });
    };

    // ==============================================================================
    // 4. VISUAL LAYER (Sprite_Picture Extension)
    // ==============================================================================

    const _Sprite_Picture_update = Sprite_Picture.prototype.update;
    Sprite_Picture.prototype.update = function() {
        _Sprite_Picture_update.call(this);
        this.updateSpine();
    };

    Sprite_Picture.prototype.updateSpine = function() {
        const picture = this.picture();
        if (!picture) return;

        // Lazy Init
        if (picture.ensureSpineData) picture.ensureSpineData();

        // Cleanup
        if (!picture._spineName) {
            if (this._spine) {
                this.removeChild(this._spine);
                this._spine.destroy(); // Pixi 4 destroy
                this._spine = null;
            }
            return;
        }

        // 3. Creation Check
        if (!this._spine || this._spineLoadedName !== picture._spineName) {
            this.createSpine(picture._spineName);
        }

        if (!this._spine) return;

        // Force Visibility
        this.visible = true;
        this.alpha = picture.opacity() / 255;
        this.blendMode = picture.blendMode();
        
        // Remove standard bitmap to prevent double rendering
        if (this.bitmap) {
            this.bitmap = null;
        }

        // Center Spine
        this._spine.x = 0;
        this._spine.y = 0;

        // 4. MANUAL TICKER (Sync with RPG Maker Game Loop)
        // Pixi 4 Spine uses seconds for delta time
        if (this._spine && this._spine.state) {
            // 1 frame at 60fps = 0.0166 seconds
            var dt = (1.0 / 60.0) * picture._spineTimeScale;
            this._spine.update(dt);
        }

        // 5. Command Processing
        while (picture._spineQueue.length > 0) {
            var cmd = picture._spineQueue.shift();
            try {
                if (cmd.type === 'set') {
                    this._spine.state.setAnimation(cmd.track, cmd.anim, cmd.loop);
                } else if (cmd.type === 'add') {
                    this._spine.state.addAnimation(cmd.track, cmd.anim, cmd.loop, cmd.delay);
                }
            } catch (e) {
                console.warn("[SpineController] Animation error: " + cmd.anim);
            }
        }

        // 7. Mixing
        while (picture._spineMixes.length > 0) {
            var mix = picture._spineMixes.shift();
            if (this._spine.stateData) {
                this._spine.stateData.setMix(mix.from, mix.to, mix.duration);
            }
        }

        // 8. Skins
        if (picture._spineSkin && this._currentSkin !== picture._spineSkin) {
            try {
                this._spine.skeleton.setSkinByName(picture._spineSkin);
                this._spine.skeleton.setSlotsToSetupPose();
                this._currentSkin = picture._spineSkin;
            } catch (e) {
                console.warn("[SpineController] Skin error: " + picture._spineSkin);
            }
        }

        // 7. Mosaic Filter
        if (picture._spineMosaic > 0) {
            if (!this._mosaicFilter) {
                this._mosaicFilter = new MosaicFilter(picture._spineMosaic);
                this._spine.filters = [this._mosaicFilter];
            }
            this._mosaicFilter.size = picture._spineMosaic;
        } else if (this._mosaicFilter) {
            this._spine.filters = null;
            this._mosaicFilter = null;
        }
    };

    Sprite_Picture.prototype.createSpine = function(name) {
        if (this._spine) {
            this.removeChild(this._spine);
            this._spine.destroy();
            this._spine = null;
        }

        const data = SpineController.Cache[name];
        if (!data) {
            console.error("[SpineController] Missing data: " + name);
            return;
        }

        try {
            // Pixi 4 Spine creation
            this._spine = new PIXI.spine.Spine(data);
            
            // Critical: Disable autoUpdate to control speed via RPG Maker loop
            this._spine.autoUpdate = false;
            
            this._spineLoadedName = name;
            this._currentSkin = null;

            // Audio Handler
            var self = this;
            this._spine.state.addListener({
                event: function(entry, event) {
                    self.handleSpineEvent(event);
                }
            });

            this.addChild(this._spine);
        } catch (e) {
            console.error(e);
        }
    };

    Sprite_Picture.prototype.handleSpineEvent = function(event) {
        if (event.data && event.data.audioPath) {
            var seName = event.data.audioPath.replace(/\.[^.]+$/, ''); // remove ext
            var se = {
                name: seName,
                volume: event.volume * 100,
                pitch: 100,
                pan: event.balance * 100
            };
            AudioManager.playSe(se);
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

    // Plugin Command Router
    const _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.call(this, command, args);
        const cmd = command.toLowerCase();

        if (cmd === 'showspine') {
            window.ShowSpine(Number(args[0]), args[1], args[2], args[3] === 'true');
        } else if (cmd === 'setspineanimation') {
            window.SetSpineAnimation(Number(args[0]), args[1], args[2] === 'true');
        } else if (cmd === 'setspineskin') {
            window.SetSpineSkin(Number(args[0]), args[1]);
        } else if (cmd === 'setspinemosaic') {
            window.SetSpineMosaic(Number(args[0]), Number(args[2]));
        } else if (cmd === 'setspinetimescale') {
            var pic = $gameScreen.picture(Number(args[0]));
            if (pic) pic._spineTimeScale = Number(args[1]);
        } else if (cmd === 'setspinemix') {
             var pic = $gameScreen.picture(Number(args[0]));
             if (pic) {
                 pic.ensureSpineData();
                 pic._spineMixes.push({ from: args[1], to: args[2], duration: Number(args[3]) });
             }
        }
    };

})();