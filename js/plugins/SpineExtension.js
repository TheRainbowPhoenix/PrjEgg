/*:
 * @plugindesc Cleaned Spine Extension Plugin (Save, Skins, Fades, Mix)
 * @author 奏ねこま (Refactored)
 * @help
 * This plugin extends the main SpineLoad plugin.
 * It handles Saving/Loading state, Skins, Fading, and Animation Layering.
 * 
 * Requires: SpineLoad plugin.
 */

(function() {
    'use strict';

    // Ensure Main Plugin is loaded
    if (!Imported['SpineLoad']) {
        console.error("SpineExtension requires SpineLoad plugin.");
        return;
    }

    const pluginName = 'SpineExtension';
    const $mpi = Makonet['SpineLoad'];

    //-----------------------------------------------------------------------------
    // Global Compatibility Exports
    // (Maintained so the First Plugin can find these arrays if referenced there)
    //-----------------------------------------------------------------------------
    window.SpinAnimePLayer = []; 
    window.Spine_EvName = [];
    window.SpineLoadFlg = false;

    //-----------------------------------------------------------------------------
    // Data Classes
    //-----------------------------------------------------------------------------
    class SpineSaveData {
        constructor(picNo, modelName, motionName, loop, opacity) {
            this._PicNo = picNo;
            this._MdlName = modelName;
            this._MtnName = motionName;
            this._loopflg = loop;
            this._opi = opacity;
        }
    }

    class SpineSkinData {
        constructor(modelName, skinName, category) {
            this._MdlName = modelName;
            this._SkinName = skinName;
            this._Class = category;
        }
    }

    class SpineAnimConfig {
        constructor(picNo, motionName, loop, layer, speed) {
            this._PicNo = picNo;
            this._MtnName = motionName;
            this._loopflg = loop;
            this._Slayer = layer;
            this._Speed = speed;
        }
    }

    class MosaicConfig {
        constructor(picNo, img, size) {
            this._PicNo = picNo;
            this._Img = img;
            this._Size = size;
        }
    }

    //-----------------------------------------------------------------------------
    // Managers (Static Logic)
    //-----------------------------------------------------------------------------
    const SpineManager = {
        fadeTimer: [], // Stores [PicNo, speed, currentAlpha]
        loadKeep: [],  // Tracks loaded files
        mosaicOkStack: [],
        mosaicErrStack: [],

        // --- Save Data Management ---
        addSave(picNo, model, motion, loop, opacity) {
            const list = $gameSystem.Spine_ViewSave;
            const existing = list.find(s => s._PicNo === picNo);
            if (existing) {
                existing._MdlName = model;
                existing._MtnName = motion;
                existing._loopflg = loop;
                existing._opi = opacity;
            } else {
                list.push(new SpineSaveData(picNo, model, motion, loop, opacity));
            }
        },

        removeSave(picNo) {
            if (!$gameSystem.Spine_ViewSave) return;
            $gameSystem.Spine_ViewSave = $gameSystem.Spine_ViewSave.filter(s => s._PicNo !== picNo);
        },

        // --- Loader ---
        preload(name) {
            if (this.loadKeep.includes(name)) return; // Already requested
            if ($mpi.spineData[name]) return; // Already loaded

            console.log(`[SpineExtension] Preloading: ${name}`);
            this.loadKeep.push(name);

            // Construct path (Assumes standard project structure)
            const path = 'img/spines/' + name.replace(/^\//, '').replace(/\.json$/, '') + '.json';
            
            const loader = new PIXI.loaders.Loader();
            loader.add(name, path);
            loader.load((loader, resources) => {
                const res = resources[name];
                if (res && res.spineData) {
                    $mpi.spineData[name] = res.spineData;
                } else {
                    console.error(`[SpineExtension] Failed to load: ${name}`);
                    // Remove from keep list to allow retry
                    const idx = this.loadKeep.indexOf(name);
                    if (idx > -1) this.loadKeep.splice(idx, 1);
                }
            });
        },

        // --- Fade Logic ---
        updateFades(interpreter) {
            if (this.fadeTimer.length === 0) return;

            this.fadeTimer = this.fadeTimer.filter(item => {
                const [picNo, speed] = item;
                // item[2] is current alpha (0.0 to 1.0)
                item[2] += speed;

                // Clamp
                if (item[2] <= 0) item[2] = 0;
                if (item[2] >= 1) item[2] = 1;

                interpreter.SetSpineColor(picNo, 1, 1, 1, item[2]);

                // Keep only if not finished (0 or 1)
                return (item[2] > 0 && item[2] < 1);
            });
        }
    };

    //-----------------------------------------------------------------------------
    // Game_System (Data Persistence)
    //-----------------------------------------------------------------------------
    const _Game_System_initialize = Game_System.prototype.initialize;
    Game_System.prototype.initialize = function() {
        _Game_System_initialize.call(this);
        this.Spine_ViewSave = []; // Saved spine instances
        this.SpineSkinApr = [];   // Composite skins
        this.SpineAnimeApr = [];  // (Kept for compatibility, though seemingly unused in provided code)
    };

    //-----------------------------------------------------------------------------
    // Game_Screen
    //-----------------------------------------------------------------------------
    const _Game_Screen_erasePicture = Game_Screen.prototype.erasePicture;
    Game_Screen.prototype.erasePicture = function(pictureId) {
        _Game_Screen_erasePicture.call(this, pictureId);
        SpineManager.removeSave(pictureId);
    };

    //-----------------------------------------------------------------------------
    // Game_Interpreter (Core Logic & Script Calls)
    //-----------------------------------------------------------------------------
    
    // Hook into update to handle Restore and Fades
    const _Game_Interpreter_update = Game_Interpreter.prototype.update;
    Game_Interpreter.prototype.update = function() {
        const result = _Game_Interpreter_update.call(this);
        
        // 1. Restore Spines on Load
        if (window.SpineLoadFlg) {
            this._restoreSpineViews();
            window.SpineLoadFlg = false;
        }

        // 2. Process Fades
        SpineManager.updateFades(this);

        // 3. Process Custom NUpdate if it exists (legacy compatibility)
        if (this.NUpdate && typeof this.NUpdate === 'function') {
            this.NUpdate();
        }

        return result;
    };

    Game_Interpreter.prototype._restoreSpineViews = function() {
        if (!$gameSystem.Spine_ViewSave) return;
        
        $gameSystem.Spine_ViewSave.forEach(data => {
            this.SpineView(
                data._PicNo,
                data._MdlName,
                data._MtnName,
                data._loopflg,
                true, true, // setX, setY
                data._opi,
                true, true  // mx, my
            );
        });
    };

    /**
     * Main Function to Display Spine
     */
    Game_Interpreter.prototype.SpineView = function(PicNo, SpineName, MoveStr, loopflg = true, setx, sety, opi = 255, mx = 100, my = 100) {
        // Auto-fetch current picture properties if flags are true
        const pic = $gameScreen.picture(PicNo);
        if (pic) {
            if (setx === true) setx = pic._x;
            if (sety === true) sety = pic._y;
            if (opi === true) opi = pic._opacity;
            if (mx === true) mx = pic._scaleX;
            if (my === true) my = pic._scaleY;
        }

        // Dynamic Load if missing
        if (!$mpi.spineData[SpineName]) {
            SpineManager.preload(SpineName);
        }

        const loopStr = loopflg ? "true" : "false";

        // Call the Plugin Command of the main plugin
        this.pluginCommand("ShowSpine", [SpineName, MoveStr, loopStr]);
        
        // Set Picture Properties (Standard MV Function)
        // this.SetPict is likely a helper from the user's project, but standard is roughly:
        // $gameScreen.showPicture(PicNo, name, origin, x, y, scaleX, scaleY, opacity, blend);
        // We will call the custom one if it exists, otherwise standard showPicture setup logic might apply.
        if (typeof this.SetPict === 'function') {
            this.SetPict(PicNo, "", setx, sety, opi, mx, my);
        }

        if (MoveStr !== "") {
            this.SetSpineAnime(PicNo, MoveStr, loopflg);
        }
    };

    // --- Animation Management ---

    Game_Interpreter.prototype.SetSpineAnime = function(PicNo, Action, loopflg = true, Slayer = -1, Speed = 100) {
        const speedVal = Speed / 100;
        
        if (Slayer === -1) {
            // Count slashes in name to determine layer? (Preserved logic)
            Slayer = (Action.match(/\//g) || []).length;
        }

        // Update Global Player List (Compatibility)
        this._updateSpinAnimePlayer(PicNo, Action, loopflg, Slayer, speedVal);

        const loopStr = loopflg ? "true" : "false";
        this.pluginCommand("SetSpineAnimation", [String(PicNo), String(Action), loopStr]);
    };

    Game_Interpreter.prototype.AddSpineAnime = function(PicNo, Action, loopflg = true, Slayer = -1, Speed = 100) {
        const speedVal = Speed / 100;
        if (Slayer === -1) Slayer = (Action.match(/\//g) || []).length;

        this._updateSpinAnimePlayer(PicNo, Action, loopflg, Slayer, speedVal);

        const loopStr = loopflg ? "true" : "false";
        this.pluginCommand("AddSpineAnimation", [String(PicNo), String(Action), loopStr]);
    };

    Game_Interpreter.prototype._updateSpinAnimePlayer = function(PicNo, Action, loopflg, Slayer, Speed) {
        // Find existing configuration to update, or push new
        const list = window.SpinAnimePLayer;
        const index = list.findIndex(p => p._PicNo === PicNo && p._MtnName === Action);

        if (index !== -1) {
            list[index]._loopflg = loopflg;
            list[index]._Slayer = Slayer;
            list[index]._Speed = Speed;
        } else {
            list.push(new SpineAnimConfig(PicNo, Action, loopflg, Slayer, Speed));
        }
    };

    // --- Skins ---

    Game_Interpreter.prototype.AddSpineSkin = function(SpineName, AddSkinName, Bnrui = "") {
        // Auto-categorize based on slash
        if (Bnrui === "" && AddSkinName.includes('/')) {
            Bnrui = AddSkinName.split('/')[0];
        }

        const list = $gameSystem.SpineSkinApr;
        let shouldAdd = true;

        if (Bnrui === "") {
            // Check duplicate exact skin
            if (list.some(s => s._MdlName === SpineName && s._SkinName === AddSkinName)) {
                shouldAdd = false;
            }
        } else {
            // Replace skin in same category
            const existing = list.find(s => s._MdlName === SpineName && s._Class === Bnrui);
            if (existing) {
                existing._SkinName = AddSkinName; // Update
                shouldAdd = false;
            }
        }

        if (shouldAdd) {
            list.push(new SpineSkinData(SpineName, AddSkinName, Bnrui));
        }
    };

    Game_Interpreter.prototype.SpineSkinReset = function() {
        $gameSystem.SpineSkinApr = [];
    };

    Game_Interpreter.prototype.SpineSkinCng = function(PicNo) {
        this.pluginCommand("SetSpineSkin", [String(PicNo), ""]);
        // Note: Global SpineSkinCnt logic removed as it seemed unused/incomplete in snippet
    };

    // --- Colors & Attachments ---

    Game_Interpreter.prototype.SetSpineColor = function(PicNo, R, G, B, A = 1) {
        this.pluginCommand("SetSpineColor", [String(PicNo), String(R), String(G), String(B), String(A)]);
    };

    Game_Interpreter.prototype.AtcColorCng = function(SpineName, AtcName, R, G, B, A = -1) {
        try {
            const data = $mpi.spineData[SpineName];
            if (!data) return;

            const slot = data.findSlot(AtcName);
            if (slot) {
                slot.color.r = R;
                slot.color.g = G;
                slot.color.b = B;
                if (A !== -1) slot.color.a = A;
            }
        } catch (e) {
            console.error(`[SpineExtension] Attachment Color Error: ${SpineName} - ${AtcName}`);
        }
    };

    // --- Fading ---

    Game_Interpreter.prototype.SpineViewFIn = function(PicNo, SpineName, MoveStr, loopflg, x, y, timer, mx = 100, my = 100) {
        // Initialize view with 0 opacity (handled by SetSpineColor alpha=0)
        this.SpineView(PicNo, SpineName, MoveStr, loopflg, x, y, 255, mx, my);
        this.SetSpineColor(PicNo, 1, 1, 1, 0);

        this._setFade(PicNo, 1 / timer, 0);
    };

    Game_Interpreter.prototype.SpineViewFOut = function(PicNo, timer) {
        this.SetSpineColor(PicNo, 1, 1, 1, 1);
        this._setFade(PicNo, -(1 / timer), 1);
        
        // Remove from save data since it's fading out/erasing
        SpineManager.removeSave(PicNo);
    };

    Game_Interpreter.prototype._setFade = function(PicNo, speed, startAlpha) {
        // Remove existing fade for this picture
        SpineManager.fadeTimer = SpineManager.fadeTimer.filter(f => f[0] !== PicNo);
        // Add new
        SpineManager.fadeTimer.push([PicNo, speed, startAlpha]);
    };

    // --- Mix & Time ---

    Game_Interpreter.prototype.MixSetting = function(PicNo, Action, MxTime) {
        this.pluginCommand("SetSpineMix", [String(PicNo), "", String(Action), String(MxTime / 60)]);
    };

    Game_Interpreter.prototype.SpineSetSpeed = function(PicNo, Speed = 100) {
        this.pluginCommand("SetSpineTimeScale", [String(PicNo), String(Speed / 100)]);
    };

    // --- Mosaic ---

    Game_Interpreter.prototype.SetSpineMosaic = function(PicNo, ImgName, MSize = 1) {
        this.pluginCommand("SetSpineMosaic", [String(PicNo), String(ImgName), String(MSize)]);
    };

    // Global helpers for Mosaic (Called by main plugin via window/Global scope usually)
    window.MosOkAdd = function(PicNo, Img, Size) {
        // Remove from Error stack
        SpineManager.mosaicErrStack = SpineManager.mosaicErrStack.filter(m => !(m._PicNo === PicNo && m._Img === Img));
        
        // Add to OK stack if not exists
        if (!SpineManager.mosaicOkStack.some(m => m._PicNo === PicNo && m._Img === Img)) {
            SpineManager.mosaicOkStack.push(new MosaicConfig(PicNo, Img, Size));
        }
    };

    window.MosErrAdd = function(PicNo, Img, Size) {
        // Prevent Duplicates
        if (SpineManager.mosaicOkStack.some(m => m._PicNo === PicNo && m._Img === Img)) return;
        if (SpineManager.mosaicErrStack.some(m => m._PicNo === PicNo && m._Img === Img)) return;

        SpineManager.mosaicErrStack.push(new MosaicConfig(PicNo, Img, Size));
    };

    // Event Name Checker
    window.CkSpineEv = function(ckName) {
        const found = window.Spine_EvName.includes(ckName);
        if (found) console.log(`[SpineEvent] Found: ${ckName}`);
        return found;
    };

    window.SpineEvArrReset = function() {
        window.Spine_EvName = [];
    };

    // Global Save Helpers (referenced in user code)
    window.Spine_SaveAdd = SpineManager.addSave;
    window.Spine_SaveDel = SpineManager.removeSave;

    // ------------------------------------------------------------------------
    // PUBLIC JS API
    // ------------------------------------------------------------------------
    window.Spine = {
        /**
         * Show a Spine model on a specific picture ID.
         * @param {number} picId - The picture ID (1-100).
         * @param {string} model - The filename of the json (without extension).
         * @param {string} anim - Initial animation name.
         * @param {boolean} loop - Whether to loop.
         * @param {number} [x] - X Coordinate.
         * @param {number} [y] - Y Coordinate.
         * @param {number} [scale] - Scale (100 = 1.0).
         */
        show: function(picId, model, anim, loop = true, x = null, y = null, scale = 100) {
            // Trigger load if missing
            if (!$mpi.spineData[model]) {
                SpineManager.preload(model);
                console.log(`Spine API: Preloading ${model}...`);
            }

            // Update Save Data
            SpineManager.addSave(picId, model, anim, loop, 255);

            // Setup Temp Actions
            $gameTemp._MSS_SpineActions = [{ name: model, animation: anim, loop: loop, type: 0 }];

            // Get defaults if x/y not provided
            let finalX = 0, finalY = 0;
            const existing = $gameScreen.picture(picId);
            if (existing) {
                finalX = (x !== null) ? x : existing._x;
                finalY = (y !== null) ? y : existing._y;
            } else {
                finalX = (x !== null) ? x : 400;
                finalY = (y !== null) ? y : 300;
            }

            $gameScreen.showPicture(picId, "", 1, finalX, finalY, scale, scale, 255, 0);
            
            // Register animation config
            this._updateAnimConfig(picId, anim, loop, 0, 1.0);
        },

        /**
         * Change current animation.
         */
        play: function(picId, anim, loop = true, layer = 0) {
            this._pushAction(picId, { animation: anim, loop: loop, type: 0 }); // Type 0 = Set
            this._updateAnimConfig(picId, anim, loop, layer, 1.0);
        },

        /**
         * Add animation to queue.
         */
        addAnimation: function(picId, anim, loop = true) {
            this._pushAction(picId, { animation: anim, loop: loop, type: 1 }); // Type 1 = Add
        },

        /**
         * Set Skin.
         */
        setSkin: function(picId, skinName) {
            this._pushAction(picId, { skin: skinName, type: 3 });
        },

        /**
         * Set Time Scale (Speed). 1.0 = normal.
         */
        setSpeed: function(picId, speed) {
            this._pushAction(picId, { timescale: speed, type: 4 });
        },

        /**
         * Internal Helper
         */
        _pushAction: function(picId, actionObj) {
            const pic = $gameScreen.picture(picId);
            if (pic) {
                if (!pic._MSS_SpineActions) pic._MSS_SpineActions = [];
                pic._MSS_SpineActions.push(actionObj);
            }
        },

        _updateAnimConfig: function(picId, anim, loop, layer, speed) {
             const list = window.SpinAnimePLayer;
             const idx = list.findIndex(p => p._PicNo === picId && p._MtnName === anim);
             if (idx >= 0) {
                 list[idx]._loopflg = loop;
                 list[idx]._Slayer = layer;
                 list[idx]._Speed = speed;
             } else {
                 list.push(new SpineAnimConfig(picId, anim, loop, layer, speed));
             }
        }
    };

    // Alias for legacy support if needed
    window.SpineAPI = window.Spine;

})();