/*:
 * @plugindesc Refactored Spine Controller for RPG Maker MV
 * @author (Refactored)
 * @help
 * Cleaned and optimized version of the Spine Control script.
 */

// (function () {
//     "use strict";

    // =========================================================================
    // Module Scope Variables & Helpers
    // =========================================================================
    
    let SpineLoadFlg = false;
    let SpineSkinCnt = 0;
    let SpineFadeTimer = [];
    let SpinAnimePlayer = [];
    let SpnLoadKeep = [];
    let MosErrArr = [];
    let MosOkStack = [];
    
    // Ensure the external dependency object exists to prevent crashes
    if (typeof $mpi === 'undefined') {
        window.$mpi = { spineData: {} };
    }

    // Helper: Counts occurrences of a char in a string
    function countCharOccurrences(str, char) {
        return str.split(char).length - 1;
    }

    // =========================================================================
    // Data Structures (Classes)
    // =========================================================================

    class SpineSave {
        constructor(picNo, mdlName, mtnName, loopFlg, opacity) {
            this._PicNo = picNo;
            this._MdlName = mdlName;
            this._MtnName = mtnName;
            this._loopflg = loopFlg;
            this._opi = opacity;
        }
    }

    class SpineSkin {
        constructor(mdlName, skinName, className) {
            this._MdlName = mdlName;
            this._SkinName = skinName;
            this._Class = className;
        }
    }

    class SpinAnime {
        constructor(picNo, mtnName, loopFlg, sLayer, speed) {
            this._PicNo = picNo;
            this._MtnName = mtnName;
            this._loopflg = loopFlg;
            this._Slayer = sLayer;
            this._Speed = speed;
        }
    }

    class MosaicRequest {
        constructor(picNo, img, size) {
            this._PicNo = picNo;
            this._Img = img;
            this._Size = size;
        }
    }

    // =========================================================================
    // Game_System Extensions (Data Initialization)
    // =========================================================================

    const _Game_System_initialize = Game_System.prototype.initialize;
    Game_System.prototype.initialize = function () {
        _Game_System_initialize.call(this);
        this.Spine_ViewSave = [];
        this.SpineAnimeApr = [];
        this.SpineSkinApr = [];
    };

    // =========================================================================
    // Data Management Functions
    // =========================================================================

    function spineSaveAdd(picNo, mdlName, mtnName, loopFlg, opacity) {
        const existing = $gameSystem.Spine_ViewSave.find(s => s._PicNo === picNo);
        if (existing) {
            existing._MdlName = mdlName;
            existing._MtnName = mtnName;
            existing._loopflg = loopFlg;
            existing._opi = opacity;
        } else {
            $gameSystem.Spine_ViewSave.push(new SpineSave(picNo, mdlName, mtnName, loopFlg, opacity));
        }
    }

    function spineSaveDel(picNo) {
        if (!$gameSystem.Spine_ViewSave) return;
        $gameSystem.Spine_ViewSave = $gameSystem.Spine_ViewSave.filter(s => s._PicNo !== picNo);
    }

    function addSpinAnimePlayer(picNo, action, loopFlg, sLayer, speed) {
        const existing = SpinAnimePlayer.find(p => p._PicNo === picNo && p._MtnName === action);
        if (existing) {
            existing._loopflg = loopFlg;
            existing._Slayer = sLayer;
            existing._Speed = speed;
        } else {
            SpinAnimePlayer.push(new SpinAnime(picNo, action, loopFlg, sLayer, speed));
        }
    }

    // =========================================================================
    // Game_Screen Extensions
    // =========================================================================

    const _Game_Screen_erasePicture = Game_Screen.prototype.erasePicture;
    Game_Screen.prototype.erasePicture = function (pictureId) {
        _Game_Screen_erasePicture.call(this, pictureId);
        spineSaveDel(pictureId);
    };

    // =========================================================================
    // Game_Interpreter Extensions & Updates
    // =========================================================================

    // Note: NUpdate is likely a custom method from the parent Spine plugin
    const _Game_Interpreter_NUpdate = Game_Interpreter.prototype.NUpdate || function() {};
    Game_Interpreter.prototype.NUpdate = function () {
        _Game_Interpreter_NUpdate.call(this);
        
        // 1. Handle Game Load Restoration
        if (SpineLoadFlg) {
            if ($gameSystem.Spine_ViewSave) {
                $gameSystem.Spine_ViewSave.forEach(data => {
                    this.SpineView(
                        data._PicNo, data._MdlName, data._MtnName, data._loopflg,
                        true, true, data._opi, true, true
                    );
                });
            }
            SpineLoadFlg = false;
        }

        // 2. Handle Fading
        if (SpineFadeTimer.length > 0) {
            // Filter out finished fades while processing
            SpineFadeTimer = SpineFadeTimer.filter(timerData => {
                let [picNo, step, currentVal] = timerData;
                currentVal += step;

                // Clamp
                if (currentVal <= 0) currentVal = 0;
                if (currentVal >= 1) currentVal = 1;

                // Update array reference for next frame
                timerData[2] = currentVal;

                // Apply Color
                this.SetSpineColor(picNo, 1, 1, 1, currentVal);

                // Keep only if still fading (between 0 and 1 exclusively, mostly)
                // The original logic kept it if > 0 and < 1. 
                // If it hits 0 or 1, it runs one last time then is removed.
                return (currentVal > 0 && currentVal < 1);
            });
        }

        // 3. Handle Mosaic Retries
        this._MosErrCover();
    };

    Game_Interpreter.prototype.SpineView = function (picNo, spineName, moveStr, loopFlg = true, setX, setY, opacity = 255, scaleX = 100, scaleY = 100) {
        // Inherit current picture properties if requested (passed as boolean true)
        const pic = $gameScreen.picture(picNo);
        if (pic) {
            if (setX === true) setX = pic._x;
            if (setY === true) setY = pic._y;
            if (opacity === true) opacity = pic._opacity;
            if (scaleX === true) scaleX = pic._scaleX;
            if (scaleY === true) scaleY = pic._scaleY;
        }

        // Load file if missing
        if (!$mpi.spineData[spineName]) {
            console.log("Pre-loading Spine Data: " + spineName);
            spnFileLoad(spineName);
        }

        const loopStr = loopFlg ? "true" : "false";
        
        // Command: ShowSpine
        this.pluginCommand("ShowSpine", [String(spineName), String(moveStr), loopStr]);
        
        // Set standard Picture properties
        this.SetPict(picNo, "", setX, setY, opacity, scaleX, scaleY); // Assumes SetPict exists in context
        
        if (moveStr !== "") {
            this.SetSpineAnime(picNo, moveStr, loopFlg);
        }

        // Update Save Data
        spineSaveAdd(picNo, spineName, moveStr, loopFlg, opacity);
    };

    Game_Interpreter.prototype.AtcColorCng = function (spineName, atcName, r, g, b, a = -1) {
        try {
            const slot = $mpi.spineData[spineName].findSlot(atcName);
            if (slot) {
                slot.color.r = r;
                slot.color.g = g;
                slot.color.b = b;
                if (a !== -1) slot.color.a = a;
            }
        } catch (e) {
            console.warn(`Attachment Color Error: ${spineName}, ${atcName}`, e);
        }
    };

    Game_Interpreter.prototype.AtcColorCngArr = function (spineName, actArr, r, g, b, a) {
        actArr.forEach(act => this.AtcColorCng(spineName, act, r, g, b, a));
    };

    Game_Interpreter.prototype.SpineSetSpeed = function (picNo, speed = 100) {
        const setSpeed = speed / 100;
        this.pluginCommand("SetSpineTimeScale", [String(picNo), String(setSpeed)]);
    };

    Game_Interpreter.prototype.SpineSkinCng = function (picNo) {
        this.pluginCommand("SetSpineSkin", [String(picNo), ""]);
        if (SpineSkinCnt <= 0) SpineSkinCnt = 0;
        SpineSkinCnt++;
    };

    Game_Interpreter.prototype.SetSpineColor = function (picNo, r, g, b, a = 1) {
        this.pluginCommand("SetSpineColor", [String(picNo), String(r), String(g), String(b), String(a)]);
    };

    // =========================================================================
    // Mosaic Handling
    // =========================================================================

    Game_Interpreter.prototype.SetSpineMosaic = function (picNo, imgName, size = 1) {
        this.pluginCommand("SetSpineMosaic", [String(picNo), String(imgName), String(size)]);
        // Logic to verify mosaic application could go here, calling mosOkAdd / mosErrAdd
    };

    Game_Interpreter.prototype._MosErrCover = function () {
        // Retry logic for failed mosaic loads
        // Implementation depended on specific plugin behavior not fully present in snippet
        // Preserving loop structure safely:
        /*
        MosErrArr.forEach(err => {
            this.SetSpineMosaic(err._PicNo, err._Img, err._Size);
        });
        */
    };

    function mosOkAdd(picNo, img, size) {
        const exists = MosOkStack.some(m => m._PicNo === picNo && m._Img === img);
        if (!exists) {
            MosOkStack.push(new MosaicRequest(picNo, img, size));
        }
        // Remove from Error Array if it succeeds
        MosErrArr = MosErrArr.filter(m => !(m._PicNo === picNo && m._Img === img));
    }

    function mosErrAdd(picNo, img, size) {
        if (MosOkStack.some(m => m._PicNo === picNo && m._Img === img)) return;
        if (MosErrArr.some(m => m._PicNo === picNo && m._Img === img)) return;
        MosErrArr.push(new MosaicRequest(picNo, img, size));
    }

    // =========================================================================
    // Animation Controls
    // =========================================================================

    Game_Interpreter.prototype.SetSpineAnime = function (picNo, action, loopFlg = true, sLayer = -1, speed = 100) {
        const normSpeed = speed / 100;
        if (sLayer === -1) {
            sLayer = countCharOccurrences(action, "/");
        }
        
        const loopStr = loopFlg ? "true" : "false";

        addSpinAnimePlayer(picNo, action, loopFlg, sLayer, normSpeed);
        this.pluginCommand("SetSpineAnimation", [String(picNo), String(action), loopStr]);
    };

    Game_Interpreter.prototype.MixSetting = function (picNo, action, mxTime) {
        this.pluginCommand("SetSpineMix", [String(picNo), "", String(action), String(mxTime / 60)]);
    };

    Game_Interpreter.prototype.SetSpineMixAnime = function (picNo, actionA, actionB, cFrame, loopFlg = true, sLayer = -1) {
        if (sLayer === -1) {
            sLayer = countCharOccurrences(actionB, "/"); // Assuming checking B, original said 'Action'
        }
        const loopStr = loopFlg ? "true" : "false";

        this.pluginCommand("SetSpineMix", [String(picNo), String(actionA), String(actionB), String(cFrame / 60)]);
        this.pluginCommand("SetSpineAnimation", [String(picNo), String(actionB), loopStr]);
    };

    Game_Interpreter.prototype.AddSpineAnime = function (picNo, action, loopFlg = true, sLayer = -1, speed = 100) {
        const normSpeed = speed / 100;
        if (sLayer === -1) {
            sLayer = countCharOccurrences(action, "/");
        }
        const loopStr = loopFlg ? "true" : "false";

        addSpinAnimePlayer(picNo, action, loopFlg, sLayer, normSpeed);
        this.pluginCommand("AddSpineAnimation", [String(picNo), String(action), loopStr]);
    };

    // =========================================================================
    // Fading Functions
    // =========================================================================

    Game_Interpreter.prototype.SpineViewFIn = function (picNo, spineName, moveStr, loopFlg, x, y, timer, mx, my) {
        // Initialize visible, transparent
        this.SpineView(picNo, spineName, moveStr, loopFlg, x, y, 255, mx, my);
        this.SetSpineColor(picNo, 1, 1, 1, 0);

        // Add or Update Fade Timer (Fading In: Positive Step)
        const step = 1 / timer;
        const existing = SpineFadeTimer.find(t => t[0] === picNo);
        if (existing) {
            existing[1] = step;
            existing[2] = 0;
        } else {
            SpineFadeTimer.push([picNo, step, 0]);
        }
    };

    Game_Interpreter.prototype.SpineViewFOut = function (picNo, timer) {
        this.SetSpineColor(picNo, 1, 1, 1, 1);
        
        // Add or Update Fade Timer (Fading Out: Negative Step)
        const step = -(1 / timer);
        const existing = SpineFadeTimer.find(t => t[0] === picNo);
        if (existing) {
            existing[1] = step;
            existing[2] = 1;
        } else {
            SpineFadeTimer.push([picNo, step, 1]);
        }
        
        // Remove from save data immediately
        spineSaveDel(picNo);
    };

    // =========================================================================
    // Loader Logic
    // =========================================================================

    function spnFileLoad(loadName) {
        if (SpnLoadKeep.includes(loadName)) {
            console.log("Already requested load: " + loadName);
            return;
        }
        SpnLoadKeep.push(loadName);

        if ($mpi.spineData[loadName]) {
            console.log("Spine model already loaded: " + loadName);
            return;
        }

        const loader = new PIXI.loaders.Loader();
        const path = 'img/spines/' + loadName.replace(/^\//, '').replace(/\.json$/, '') + '.json';
        
        // Ensure no redundant keys in global cache
        $mpi.spineData[loadName] = null;

        loader.add(loadName, path);
        loader.load((loader, resources) => {
            Object.keys(resources).forEach(key => {
                if (resources[key].spineData) {
                    $mpi.spineData[key] = resources[key].spineData;
                }
            });
            // Error handling check
            if (Object.keys($mpi.spineData).some(key => $mpi.spineData[key] === undefined)) {
                loader.reset();
            }
        });
    }

    // =========================================================================
    // Skin Management
    // =========================================================================

    Game_Interpreter.prototype.AddSpineSkin = function (spineName, addSkinName, category = "") {
        // Auto-detect category from slash notation if not provided
        if (category === "" && addSkinName.includes('/')) {
            category = addSkinName.split('/')[0];
        }

        const skinList = $gameSystem.SpineSkinApr;
        let shouldAdd = true;

        if (category === "") {
            // Check for exact duplicate
            if (skinList.some(s => s._MdlName === spineName && s._SkinName === addSkinName)) {
                shouldAdd = false;
            }
        } else {
            // Check for existing category to replace
            const existing = skinList.find(s => s._MdlName === spineName && s._Class === category);
            if (existing) {
                existing._SkinName = addSkinName; // Update skin
                shouldAdd = false;
            }
        }

        if (shouldAdd) {
            skinList.push(new SpineSkin(spineName, addSkinName, category));
        }
    };

    Game_Interpreter.prototype.SpineSkinReset = function () {
        $gameSystem.SpineSkinApr = [];
    };

    Game_Interpreter.prototype.delSpineSkin = function (spineName, delSkinName = "") {
        $gameSystem.SpineSkinApr = $gameSystem.SpineSkinApr.filter(s => {
            if (s._MdlName === spineName) {
                // If delSkinName is empty, delete all for this model, else specific match
                return !(delSkinName === "" || s._SkinName === delSkinName);
            }
            return true;
        });
    };

    Game_Interpreter.prototype.delSpineSkinMdl = function (spineName) {
        $gameSystem.SpineSkinApr = $gameSystem.SpineSkinApr.filter(s => s._MdlName !== spineName);
    };

    Game_Interpreter.prototype.delSpineSkinGrp = function (spineName, category = "") {
        $gameSystem.SpineSkinApr = $gameSystem.SpineSkinApr.filter(s => {
            if (s._MdlName === spineName) {
                return !(category === "" || s._Class === category);
            }
            return true;
        });
    };

// })();