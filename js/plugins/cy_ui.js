//==============================================================================

"use strict";

/*:
 * @plugindesc Cyberpunk UI Mod - Main Plugin Entry Point
 * @author Cyberpunk UI Mod
 *
 * @param enableCyberpunkTitle
 * @text Enable Cyberpunk Title
 * @type boolean
 * @default true
 * @desc Replace the default title screen with the Cyberpunk-styled title.
 *
 * @param enableCyberpunkOptions
 * @text Enable Cyberpunk Options
 * @type boolean
 * @default true
 * @desc Replace the default options menu with the Cyberpunk-styled options.
 *
 * @param titleLogoX
 * @text Title Logo X Position
 * @type number
 * @default 80
 * @desc X position of the game logo on the title screen.
 *
 * @param titleLogoY
 * @text Title Logo Y Offset
 * @type number
 * @default -150
 * @desc Y offset from center for the game logo on the title screen.
 *
 * @param commandWindowX
 * @text Command Window X Position
 * @type number
 * @default 80
 * @desc X position of the command window on the title screen.
 *
 * @help
 * ============================================================================
 * Cyberpunk UI Mod - Main Plugin
 * ============================================================================
 *
 * This is the main entry point for the Cyberpunk UI Mod. It overrides the
 * default RPG Maker title screen and options menu with Cyberpunk 2077-inspired
 * versions.
 *
 * FEATURES:
 * - Replaces Scene_Title with CY_Scene_Title
 * - Replaces Scene_Options with CY_Scene_Options
 * - Configurable via plugin parameters
 * - Does not modify any core RPG Maker files directly
 *
 * ============================================================================
 */
(function () {
  "use strict";

  // ============================================
  // Plugin Parameters
  // ============================================

  var pluginName = "cy_ui";
  var parameters = PluginManager.parameters(pluginName);


//-----------------------------------------------------------------------------

//=============================================================================
// CY_System.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Core System Module
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_System - Core module containing shared color palette, constants,
 * and utility functions for the Cyberpunk UI mod.
 *
 * This plugin must be loaded before all other CY_ plugins.
 */

var CY_System = CY_System || {};

//-----------------------------------------------------------------------------
// Color Palette
//-----------------------------------------------------------------------------

/**
 * Global color palette for the Cyberpunk UI theme.
 * All CY_ prefixed classes reference these colors for visual consistency.
 */
CY_System.Colors = {
    cyan: '#5CF5FA',                    // Primary highlight (updated)
    cyanDark: '#1B0E18',                // Dark cyan for selected backgrounds
    darkRed: '#842624',                 // Accent/background (updated)
    lightRed: '#FF6158',                // Text accent / borders (updated)
    backgroundBlack: 'rgba(0, 0, 0, 0.7)',    // Semi-transparent bg
    backgroundSolid: 'rgba(10, 10, 12, 0.9)', // More opaque bg
    inactiveText: '#8a8a8a',            // Disabled/unselected text
    white: '#ffffff',                   // Primary text
    yellow: '#f0f000'                   // Warning/special
};

// Global UI Constants
CY_System._UI = {
    ATK_BTN_SZ: 96
};

//-----------------------------------------------------------------------------
// Constants
//-----------------------------------------------------------------------------

/**
 * Corner cut size in pixels for the signature Cyberpunk angled corners.
 */
CY_System.CORNER_CUT = 12;

/**
 * Animation speed constants (in frames).
 */
CY_System.FADE_SPEED = 8;
CY_System.HIGHLIGHT_SPEED = 4;


//-----------------------------------------------------------------------------
// Utility Functions
//-----------------------------------------------------------------------------

/**
 * Draw a filled rectangle with a cut (angled) bottom-right corner.
 * This is the signature visual element of the Cyberpunk UI style.
 *
 * @param {Bitmap} bitmap - The bitmap to draw on
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {number} w - Width of the rectangle
 * @param {number} h - Height of the rectangle
 * @param {string} color - Fill color (CSS color string)
 * @param {number} [cutSize] - Size of the corner cut in pixels (default: CORNER_CUT)
 */
CY_System.drawCutCornerRect = function (bitmap, x, y, w, h, color, cutSize) {
    cutSize = cutSize || CY_System.CORNER_CUT;

    // Ensure cutSize doesn't exceed rectangle dimensions
    cutSize = Math.min(cutSize, w, h);

    var ctx = bitmap._context;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - cutSize);
    ctx.lineTo(x + w - cutSize, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    bitmap._baseTexture.update();
};

/**
 * Draw only the border of a rectangle with a cut (angled) bottom-right corner.
 * Used for outline effects and selection highlights.
 *
 * @param {Bitmap} bitmap - The bitmap to draw on
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {number} w - Width of the rectangle
 * @param {number} h - Height of the rectangle
 * @param {string} color - Stroke color (CSS color string)
 * @param {number} [lineWidth] - Width of the border line (default: 2)
 * @param {number} [cutSize] - Size of the corner cut in pixels (default: CORNER_CUT)
 */
CY_System.drawCutCornerBorder = function (bitmap, x, y, w, h, color, lineWidth, cutSize) {
    cutSize = cutSize || CY_System.CORNER_CUT;
    lineWidth = lineWidth || 2;

    // Ensure cutSize doesn't exceed rectangle dimensions
    cutSize = Math.min(cutSize, w, h);

    var ctx = bitmap._context;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - cutSize);
    ctx.lineTo(x + w - cutSize, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    bitmap._baseTexture.update();
};

/**
 * Draw a filled rectangle with a cut (angled) bottom-LEFT corner.
 * Mirror of drawCutCornerRect for left-side buttons (like OFF toggles).
 *
 * @param {Bitmap} bitmap - The bitmap to draw on
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {number} w - Width of the rectangle
 * @param {number} h - Height of the rectangle
 * @param {string} color - Fill color (CSS color string)
 * @param {number} [cutSize] - Size of the corner cut in pixels (default: CORNER_CUT)
 */
CY_System.drawCutCornerRectLeft = function (bitmap, x, y, w, h, color, cutSize) {
    cutSize = cutSize || CY_System.CORNER_CUT;

    // Ensure cutSize doesn't exceed rectangle dimensions
    cutSize = Math.min(cutSize, w, h);

    var ctx = bitmap._context;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + cutSize, y + h);
    ctx.lineTo(x, y + h - cutSize);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    bitmap._baseTexture.update();
};

/**
 * Draw L-shaped corner hints for subtle selection indication.
 * Used in settings menus for a more subtle highlight.
 *
 * @param {Bitmap} bitmap - The bitmap to draw on
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {number} w - Width of the area
 * @param {number} h - Height of the area
 * @param {string} color - Color for the corner hints
 * @param {number} [cornerSize] - Size of the L corner (default: 8)
 * @param {number} [lineWidth] - Width of the lines (default: 2)
 */
CY_System.drawCornerHints = function (bitmap, x, y, w, h, color, cornerSize, lineWidth) {
    cornerSize = cornerSize || 8;
    lineWidth = lineWidth || 2;

    var ctx = bitmap._context;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;

    // Top-right corner (L rotated)
    ctx.beginPath();
    ctx.moveTo(x + w - cornerSize, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + cornerSize);
    ctx.stroke();

    // Bottom-left corner (L shape)
    ctx.beginPath();
    ctx.moveTo(x, y + h - cornerSize);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + cornerSize, y + h);
    ctx.stroke();

    ctx.restore();
    bitmap._baseTexture.update();
};


//-----------------------------------------------------------------------------
// ConfigManager Extensions for CY Settings
//-----------------------------------------------------------------------------

/**
 * Extend ConfigManager to include CRT shader setting.
 * Default value is true (CRT shader enabled).
 */
(function () {
    // Store original makeData
    var _ConfigManager_makeData = ConfigManager.makeData;
    ConfigManager.makeData = function () {
        var config = _ConfigManager_makeData.call(this);
        config.crtShader = this.crtShader;
        return config;
    };

    // Store original applyData
    var _ConfigManager_applyData = ConfigManager.applyData;
    ConfigManager.applyData = function (config) {
        _ConfigManager_applyData.call(this, config);
        // Default to true if not set
        this.crtShader = this.readFlag(config, 'crtShader', true);
    };

    // Helper to read flag with default value
    ConfigManager.readFlag = ConfigManager.readFlag || function (config, name, defaultValue) {
        if (name in config) {
            return !!config[name];
        } else {
            return defaultValue;
        }
    };

    // Initialize default value
    if (ConfigManager.crtShader === undefined) {
        ConfigManager.crtShader = true;
    }
})();


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Window_Base.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Base Window Class
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Window_Base - Base window class with Cyberpunk styling.
 * Extends Window_Base from RPG Maker with custom visual elements:
 * - Semi-transparent black background
 * - Cut corner (45-degree angle) on bottom-right
 * - No default RPG Maker window frame
 * - Custom color scheme using CY_System.Colors
 *
 * This plugin requires CY_System.js to be loaded first.
 *
 * Requirements fulfilled:
 * - 2.1: Extends Window_Base from RPG Maker
 * - 2.2: Semi-transparent black background using CY_System.Colors.backgroundBlack
 * - 2.3: Bottom-right corner cut at 45-degree angle
 * - 2.4: Does not display default RPG Maker window frame
 * - 2.5: Supports all standard RPG Maker window operations
 */

//-----------------------------------------------------------------------------
// CY_Window_Base
//
// The base window class with Cyberpunk styling. Extends Window_Base.
//-----------------------------------------------------------------------------

function CY_Window_Base() {
    this.initialize.apply(this, arguments);
}

CY_Window_Base.prototype = Object.create(Window_Base.prototype);
CY_Window_Base.prototype.constructor = CY_Window_Base;

/**
 * Initialize the Cyberpunk-styled window.
 * @param {number} x - X position of the window
 * @param {number} y - Y position of the window
 * @param {number} width - Width of the window
 * @param {number} height - Height of the window
 */
CY_Window_Base.prototype.initialize = function(x, y, width, height) {
    this._cyBackSprite = null;
    Window_Base.prototype.initialize.call(this, x, y, width, height);
    this.createCyBackground();
};

/**
 * Override: Don't load default windowskin.
 * We use custom drawing instead of the standard RPG Maker window skin.
 * Requirement 2.4: Does not display default RPG Maker window frame
 */
CY_Window_Base.prototype.loadWindowskin = function() {
    // No-op: We use custom drawing instead of windowskin
    // Still create an empty windowskin to prevent errors from methods that expect it
    this._windowskin = new Bitmap(1, 1);
};

/**
 * Override: Hide default window frame.
 * Requirement 2.4: Does not display default RPG Maker window frame
 */
CY_Window_Base.prototype._refreshFrame = function() {
    // No-op: Custom background handles the frame
    // Clear the frame sprite to ensure nothing is displayed
    if (this._windowFrameSprite && this._windowFrameSprite.bitmap) {
        this._windowFrameSprite.bitmap.clear();
    }
};

/**
 * Override: Hide default window back.
 * Requirement 2.4: Does not display default RPG Maker window frame
 */
CY_Window_Base.prototype._refreshBack = function() {
    // No-op: Custom background handles this
    // Clear the back sprite to ensure nothing is displayed
    if (this._windowBackSprite && this._windowBackSprite.bitmap) {
        this._windowBackSprite.bitmap.clear();
    }
};

/**
 * Create custom background sprite with cut corner.
 * Requirement 2.2: Semi-transparent black background
 * Requirement 2.3: Bottom-right corner cut at 45-degree angle
 */
CY_Window_Base.prototype.createCyBackground = function() {
    // Create the background sprite if it doesn't exist
    if (!this._cyBackSprite) {
        this._cyBackSprite = new Sprite();
        this._cyBackSprite.bitmap = new Bitmap(this.width, this.height);
        // Add at index 0 to be behind all other content
        this.addChildAt(this._cyBackSprite, 0);
    }
    this.refreshCyBackground();
};

/**
 * Refresh the custom Cyberpunk background.
 * Draws a semi-transparent black rectangle with cut bottom-right corner.
 */
CY_Window_Base.prototype.refreshCyBackground = function() {
    if (!this._cyBackSprite) return;
    
    const bmp = this._cyBackSprite.bitmap;
    
    // Resize bitmap if window size changed
    if (bmp.width !== this.width || bmp.height !== this.height) {
        bmp.resize(this.width, this.height);
    }
    
    bmp.clear();
    
    // Draw the cut corner rectangle with semi-transparent black background
    // Requirement 2.2: Uses CY_System.Colors.backgroundBlack
    // Requirement 2.3: Uses CY_System.drawCutCornerRect for 45-degree cut
    CY_System.drawCutCornerRect(
        bmp, 
        0, 
        0, 
        this.width, 
        this.height, 
        CY_System.Colors.backgroundBlack
    );
};

/**
 * Override: Return Cyberpunk white color for normal text.
 * Uses CY_System.Colors.white instead of windowskin color.
 * @returns {string} The normal text color
 */
CY_Window_Base.prototype.normalColor = function() {
    return CY_System.Colors.white;
};

/**
 * Override: Return Cyberpunk cyan color for system text.
 * Uses CY_System.Colors.cyan instead of windowskin color.
 * @returns {string} The system text color
 */
CY_Window_Base.prototype.systemColor = function() {
    return CY_System.Colors.cyan;
};

/**
 * Override: Return Cyberpunk light red for crisis color.
 * @returns {string} The crisis color
 */
CY_Window_Base.prototype.crisisColor = function() {
    return CY_System.Colors.lightRed;
};

/**
 * Override: Return Cyberpunk dark red for death color.
 * @returns {string} The death color
 */
CY_Window_Base.prototype.deathColor = function() {
    return CY_System.Colors.darkRed;
};

/**
 * Override: Return inactive text color for gauge background.
 * @returns {string} The gauge background color
 */
CY_Window_Base.prototype.gaugeBackColor = function() {
    return CY_System.Colors.inactiveText;
};

/**
 * Override move to refresh background when window is resized.
 * Requirement 2.5: Supports all standard RPG Maker window operations
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {number} width - Width
 * @param {number} height - Height
 */
CY_Window_Base.prototype.move = function(x, y, width, height) {
    Window_Base.prototype.move.call(this, x, y, width, height);
    // Refresh background after resize
    if (this._cyBackSprite) {
        this.refreshCyBackground();
    }
};

/**
 * Override update to ensure background stays in sync.
 * Requirement 2.5: Supports all standard RPG Maker window operations
 */
CY_Window_Base.prototype.update = function() {
    Window_Base.prototype.update.call(this);
    // Update background visibility based on window openness
    if (this._cyBackSprite) {
        this._cyBackSprite.visible = this.isOpen();
        this._cyBackSprite.alpha = this.openness / 255;
    }
};

/**
 * Override destroy to clean up custom sprites.
 * @param {object} options - Destroy options
 */
CY_Window_Base.prototype.destroy = function(options) {
    if (this._cyBackSprite) {
        if (this._cyBackSprite.bitmap) {
            this._cyBackSprite.bitmap.destroy();
        }
        this._cyBackSprite.destroy();
        this._cyBackSprite = null;
    }
    Window_Base.prototype.destroy.call(this, options);
};



//-----------------------------------------------------------------------------

//=============================================================================
// CY_Window_Selectable.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Selectable Window Class
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Window_Selectable - Selectable window class with Cyberpunk cursor styling.
 * Extends Window_Selectable with custom visual elements:
 * - Mixin of CY_Window_Base methods for background rendering
 * - Custom cyan selection highlight with cut corner
 * - Left border accent on selected items
 * - Semi-transparent highlight background
 *
 * This plugin requires CY_System.js and CY_Window_Base.js to be loaded first.
 *
 * Requirements fulfilled:
 * - 2.2: Semi-transparent black background using CY_System.Colors.backgroundBlack
 * - 2.3: Bottom-right corner cut at 45-degree angle
 * - 4.3: Cyan highlight for selected items
 * - 4.4: Custom cursor with left border accent
 */

//-----------------------------------------------------------------------------
// CY_Window_Selectable
//
// The selectable window class with Cyberpunk cursor styling.
// Extends Window_Selectable with custom highlight sprite.
//-----------------------------------------------------------------------------

function CY_Window_Selectable() {
    this.initialize.apply(this, arguments);
}

CY_Window_Selectable.prototype = Object.create(Window_Selectable.prototype);
CY_Window_Selectable.prototype.constructor = CY_Window_Selectable;

//-----------------------------------------------------------------------------
// Mixin CY_Window_Base methods for background rendering
//-----------------------------------------------------------------------------

/**
 * Override: Don't load default windowskin.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype.loadWindowskin = CY_Window_Base.prototype.loadWindowskin;

/**
 * Override: Hide default window frame.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype._refreshFrame = CY_Window_Base.prototype._refreshFrame;

/**
 * Override: Hide default window back.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype._refreshBack = CY_Window_Base.prototype._refreshBack;

/**
 * Create custom background sprite with cut corner.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype.createCyBackground = CY_Window_Base.prototype.createCyBackground;

/**
 * Refresh the custom Cyberpunk background.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype.refreshCyBackground = CY_Window_Base.prototype.refreshCyBackground;

/**
 * Override: Return Cyberpunk white color for normal text.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype.normalColor = CY_Window_Base.prototype.normalColor;

/**
 * Override: Return Cyberpunk cyan color for system text.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype.systemColor = CY_Window_Base.prototype.systemColor;

/**
 * Override: Return Cyberpunk light red for crisis color.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype.crisisColor = CY_Window_Base.prototype.crisisColor;

/**
 * Override: Return Cyberpunk dark red for death color.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype.deathColor = CY_Window_Base.prototype.deathColor;

/**
 * Override: Return inactive text color for gauge background.
 * Mixin from CY_Window_Base.
 */
CY_Window_Selectable.prototype.gaugeBackColor = CY_Window_Base.prototype.gaugeBackColor;

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

/**
 * Initialize the Cyberpunk-styled selectable window.
 * @param {number} x - X position of the window
 * @param {number} y - Y position of the window
 * @param {number} width - Width of the window
 * @param {number} height - Height of the window
 */
CY_Window_Selectable.prototype.initialize = function(x, y, width, height) {
    this._cyBackSprite = null;
    this._highlightSprite = null;
    this._highlightTargetAlpha = 0;
    this._highlightCurrentAlpha = 0;
    this._lastSelectedIndex = -1;
    Window_Selectable.prototype.initialize.call(this, x, y, width, height);
    this.createCyBackground();
    this.createHighlightSprite();
};

//-----------------------------------------------------------------------------
// Custom Highlight Sprite
//-----------------------------------------------------------------------------

/**
 * Create custom highlight sprite for selection cursor.
 * Requirement 4.3: Cyan highlight for selected items
 * Requirement 4.4: Custom cursor styling
 */
CY_Window_Selectable.prototype.createHighlightSprite = function() {
    this._highlightSprite = new Sprite();
    // Initial size based on item dimensions
    var w = this.itemWidth();
    var h = this.itemHeight();
    this._highlightSprite.bitmap = new Bitmap(w, h);
    
    // FIX FOR MV CHILD ORDERING
    if (this._clientArea) {
        // MZ style - add to client area at index 0 (behind contents)
        this._clientArea.addChildAt(this._highlightSprite, 0);
    } else {
        // MV Style
        // Logic: 
        // Index 0 is typically _cyBackSprite (added in createCyBackground)
        // We want Highlight at Index 1 (Above Back)
        // Text Contents (added internally by MV) usually float on top or are handled separately in render
        
        // Find where our custom background is
        var backIndex = this.children.indexOf(this._cyBackSprite);
        
        if (backIndex >= 0) {
            // Add directly in front of the background
            this.addChildAt(this._highlightSprite, backIndex + 1);
        } else {
            // Fallback if background missing
            this.addChildAt(this._highlightSprite, 0);
        }
    }
};

/**
 * Override: Use custom highlight instead of default cursor.
 * Hides the default RPG Maker cursor rectangle and uses our custom highlight sprite.
 */
CY_Window_Selectable.prototype.updateCursor = function() {
    // Hide default cursor by setting it to zero size
    this.setCursorRect(0, 0, 0, 0);
    // Update our custom highlight
    this.updateHighlight();
};

/**
 * Update the custom highlight sprite position and visibility.
 * Called when selection changes or window state updates.
 */
CY_Window_Selectable.prototype.updateHighlight = function() {
    if (!this._highlightSprite) return;
    
    var shouldShow = this.index() >= 0 && this.active;
    
    // Set target alpha for fade animation
    this._highlightTargetAlpha = shouldShow ? 1.0 : 0;
    
    if (shouldShow) {
        var rect = this.itemRect(this.index());
        // Position highlight - if in clientArea, no padding offset needed
        if (this._clientArea) {
            this._highlightSprite.x = rect.x;
            this._highlightSprite.y = rect.y;
        } else {
            this._highlightSprite.x = rect.x + this.padding;
            this._highlightSprite.y = rect.y + this.padding;
        }
        this._highlightSprite.visible = true;
        
        // Only refresh graphics if selection changed
        if (this._lastSelectedIndex !== this.index()) {
            this.refreshHighlight(rect.width, rect.height);
            this._lastSelectedIndex = this.index();
            // Reset alpha for instant appearance on new selection
            this._highlightCurrentAlpha = 1.0;
        }
    }
};

/**
 * Update highlight fade animation.
 * Smoothly transitions highlight alpha for polish.
 */
CY_Window_Selectable.prototype.updateHighlightFade = function() {
    if (!this._highlightSprite) return;
    
    var fadeSpeed = 0.15; // Adjust for faster/slower fade
    
    if (this._highlightCurrentAlpha < this._highlightTargetAlpha) {
        this._highlightCurrentAlpha = Math.min(
            this._highlightCurrentAlpha + fadeSpeed,
            this._highlightTargetAlpha
        );
    } else if (this._highlightCurrentAlpha > this._highlightTargetAlpha) {
        this._highlightCurrentAlpha = Math.max(
            this._highlightCurrentAlpha - fadeSpeed,
            this._highlightTargetAlpha
        );
    }
    
    this._highlightSprite.alpha = this._highlightCurrentAlpha * (this.openness / 255);
    
    // Hide completely when faded out
    if (this._highlightCurrentAlpha <= 0) {
        this._highlightSprite.visible = false;
    }
};

/**
 * Refresh the highlight sprite graphics.
 * Draws a dark cyan background with cut corner and cyan border on all sides.
 * Requirement 4.3: Cyan highlight for selected items
 * Requirement 4.4: Border on all sides including cut corner
 * @param {number} w - Width of the highlight
 * @param {number} h - Height of the highlight
 */
CY_Window_Selectable.prototype.refreshHighlight = function(w, h) {
    var bmp = this._highlightSprite.bitmap;
    
    // Resize bitmap if dimensions changed
    if (bmp.width !== w || bmp.height !== h) {
        bmp.resize(w, h);
    }
    
    bmp.clear();
    
    // Draw dark cyan background with cut corner
    var highlightCutSize = 8;
    CY_System.drawCutCornerRect(
        bmp, 
        0, 
        0, 
        w, 
        h, 
        'rgba(27, 14, 24, 0.85)', // Dark cyan/purple background (#1B0E18 with opacity)
        highlightCutSize
    );
    
    // Draw cyan border on all sides including cut corner
    var borderWidth = 2;
    CY_System.drawCutCornerBorder(
        bmp,
        0,
        0,
        w,
        h,
        CY_System.Colors.cyan,
        borderWidth,
        highlightCutSize
    );
};

//-----------------------------------------------------------------------------
// Override update methods to sync highlight
//-----------------------------------------------------------------------------

/**
 * Override update to ensure highlight stays in sync.
 */
CY_Window_Selectable.prototype.update = function() {
    Window_Selectable.prototype.update.call(this);
    
    // Update background visibility based on window openness
    if (this._cyBackSprite) {
        this._cyBackSprite.visible = this.isOpen();
        this._cyBackSprite.alpha = this.openness / 255;
    }
    
    // Update highlight fade animation
    this.updateHighlightFade();
};

/**
 * Override select to update highlight when selection changes.
 * @param {number} index - The index to select
 */
CY_Window_Selectable.prototype.select = function(index) {
    Window_Selectable.prototype.select.call(this, index);
    this.updateHighlight();
};

/**
 * Override activate to update highlight when window becomes active.
 */
CY_Window_Selectable.prototype.activate = function() {
    Window_Selectable.prototype.activate.call(this);
    this._highlightTargetAlpha = 1.0;
    this.updateHighlight();
};

/**
 * Override deactivate to fade out highlight when window becomes inactive.
 */
CY_Window_Selectable.prototype.deactivate = function() {
    Window_Selectable.prototype.deactivate.call(this);
    this._highlightTargetAlpha = 0;
    // Don't call updateHighlight here - let the fade handle it
};

/**
 * Override move to refresh background and highlight when window is resized.
 * @param {number} x - X position
 * @param {number} y - Y position
 * @param {number} width - Width
 * @param {number} height - Height
 */
CY_Window_Selectable.prototype.move = function(x, y, width, height) {
    Window_Selectable.prototype.move.call(this, x, y, width, height);
    // Refresh background after resize
    if (this._cyBackSprite) {
        this.refreshCyBackground();
    }
    // Update highlight position
    this.updateHighlight();
};

/**
 * Override destroy to clean up custom sprites.
 * @param {object} options - Destroy options
 */
CY_Window_Selectable.prototype.destroy = function(options) {
    if (this._cyBackSprite) {
        if (this._cyBackSprite.bitmap) {
            this._cyBackSprite.bitmap.destroy();
        }
        this._cyBackSprite.destroy();
        this._cyBackSprite = null;
    }
    if (this._highlightSprite) {
        if (this._highlightSprite.bitmap) {
            this._highlightSprite.bitmap.destroy();
        }
        this._highlightSprite.destroy();
        this._highlightSprite = null;
    }
    Window_Selectable.prototype.destroy.call(this, options);
};



//-----------------------------------------------------------------------------

//=============================================================================
// CY_Window_TabBar.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Tab Bar Window Class
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Window_TabBar - Horizontal tab navigation bar for the options screen.
 * Extends CY_Window_Selectable with custom tab styling:
 * - Horizontal layout with maxCols = tab count
 * - Cyan underline for selected tab
 * - L1/R1 indicators on left/right edges
 * - Pageup/pagedown handling for tab switching
 *
 * This plugin requires CY_System.js and CY_Window_Selectable.js to be loaded first.
 *
 * Requirements fulfilled:
 * - 5.2: Horizontal tab bar with categories
 * - 5.3: L1/LB or Q navigates to previous tab
 * - 5.4: R1/RB or E navigates to next tab
 * - 5.5: Selected tab highlighted with cyan color
 */

//-----------------------------------------------------------------------------
// CY_Window_TabBar
//
// The horizontal tab navigation bar with Cyberpunk styling.
// Extends CY_Window_Selectable for selection functionality.
//-----------------------------------------------------------------------------

function CY_Window_TabBar() {
    this.initialize.apply(this, arguments);
}

CY_Window_TabBar.prototype = Object.create(CY_Window_Selectable.prototype);
CY_Window_TabBar.prototype.constructor = CY_Window_TabBar;

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

/**
 * Initialize the Cyberpunk-styled tab bar.
 * @param {string[]} [tabs] - Array of tab names (default: ['SOUND', 'CONTROLS', 'GAMEPLAY'])
 */
CY_Window_TabBar.prototype.initialize = function(tabs) {
    this._tabs = tabs || ['SOUND', 'CONTROLS', 'GAMEPLAY'];
    var tabWidth = 120; // Fixed width per tab
    var width = tabWidth * this._tabs.length + 100; // Add space for L1/R1 indicators
    var height = 40; // Compact height for tab bar
    CY_Window_Selectable.prototype.initialize.call(this, 0, 0, width, height);
    this.refresh();
    this.select(0);
};

/**
 * Override standardPadding for minimal padding in tab bar.
 * @returns {number} Padding value
 */
CY_Window_TabBar.prototype.standardPadding = function() {
    return 4;
};

/**
 * Override textPadding for minimal text padding.
 * @returns {number} Text padding value
 */
CY_Window_TabBar.prototype.textPadding = function() {
    return 2;
};

//-----------------------------------------------------------------------------
// Layout Configuration
//-----------------------------------------------------------------------------

/**
 * Return the number of columns (horizontal layout).
 * Each tab is a column, enabling horizontal navigation.
 * @returns {number} Number of columns equal to tab count
 */
CY_Window_TabBar.prototype.maxCols = function() {
    return this._tabs.length;
};

/**
 * Return the total number of items (tabs).
 * @returns {number} Number of tabs
 */
CY_Window_TabBar.prototype.maxItems = function() {
    return this._tabs.length;
};

/**
 * Calculate the width of each tab item.
 * Fixed width per tab for compact layout.
 * @returns {number} Width of each tab in pixels
 */
CY_Window_TabBar.prototype.itemWidth = function() {
    return 120; // Fixed width per tab
};

/**
 * Override itemHeight for compact tabs.
 * @returns {number} Height of each tab item
 */
CY_Window_TabBar.prototype.itemHeight = function() {
    return 28;
};

//-----------------------------------------------------------------------------
// Drawing
//-----------------------------------------------------------------------------

/**
 * Draw a single tab item.
 * Selected tabs get cyan text and an underline indicator.
 * Unselected tabs use inactive text color.
 * @param {number} index - Index of the tab to draw
 */
CY_Window_TabBar.prototype.drawItem = function(index) {
    var rect = this.itemRect(index);
    var isSelected = (index === this.index());
    
    // Use smaller font for compact tabs
    this.contents.fontSize = 18;
    
    // Draw tab text with appropriate color
    if (isSelected) {
        this.changeTextColor(CY_System.Colors.cyan);
        // Draw cyan underline for selected tab
        var underlineHeight = 2;
        var underlineY = rect.y + rect.height - 2;
        this.contents.fillRect(
            rect.x, 
            underlineY, 
            rect.width, 
            underlineHeight, 
            CY_System.Colors.cyan
        );
    } else {
        this.changeTextColor(CY_System.Colors.inactiveText);
    }
    
    // Draw centered tab text
    this.drawText(this._tabs[index], rect.x, rect.y, rect.width, 'center');
    
    // Reset font size
    this.resetFontSettings();
};

/**
 * Refresh the tab bar contents.
 * Draws all tabs, L1/R1 navigation indicators, and bottom border.
 */
CY_Window_TabBar.prototype.refresh = function() {
    CY_Window_Selectable.prototype.refresh.call(this);
    this.drawNavigationIndicators();
    this.drawBottomBorder();
};

/**
 * Draw the bottom border line.
 */
CY_Window_TabBar.prototype.drawBottomBorder = function() {
    var borderY = this.contentsHeight() - 1;
    this.contents.fillRect(0, borderY, this.contentsWidth(), 1, '#431716');
};

/**
 * Draw L1/R1 navigation indicators on left and right edges.
 * These indicate that shoulder buttons can be used for tab switching.
 */
CY_Window_TabBar.prototype.drawNavigationIndicators = function() {
    this.contents.fontSize = 14;
    var indicatorWidth = 30;
    var y = 4;
    
    // Draw L1 indicator on left edge
    this.changeTextColor(CY_System.Colors.inactiveText);
    this.drawText('L1', 4, y, indicatorWidth, 'left');
    
    // Draw R1 indicator on right edge
    this.drawText('R1', this.contentsWidth() - indicatorWidth - 4, y, indicatorWidth, 'right');
    
    this.resetFontSettings();
};

//-----------------------------------------------------------------------------
// Tab Access
//-----------------------------------------------------------------------------

/**
 * Get the currently selected tab name.
 * @returns {string} Name of the currently selected tab
 */
CY_Window_TabBar.prototype.currentTab = function() {
    return this._tabs[this.index()];
};

/**
 * Get the index of a tab by name.
 * @param {string} tabName - Name of the tab to find
 * @returns {number} Index of the tab, or -1 if not found
 */
CY_Window_TabBar.prototype.findTab = function(tabName) {
    return this._tabs.indexOf(tabName);
};

/**
 * Select a tab by name.
 * @param {string} tabName - Name of the tab to select
 */
CY_Window_TabBar.prototype.selectTab = function(tabName) {
    var index = this.findTab(tabName);
    if (index >= 0) {
        this.select(index);
    }
};

//-----------------------------------------------------------------------------
// Input Handling
//-----------------------------------------------------------------------------

/**
 * Process input handling for the tab bar.
 * Adds L1/R1 (pageup/pagedown) support for tab switching.
 * Requirement 5.3: L1/LB or Q navigates to previous tab
 * Requirement 5.4: R1/RB or E navigates to next tab
 */
CY_Window_TabBar.prototype.processHandling = function() {
    CY_Window_Selectable.prototype.processHandling.call(this);
    
    if (this.isOpenAndActive()) {
        // L1/LB/Q - Navigate to previous tab
        if (Input.isTriggered('pageup')) {
            this.processPreviousTab();
        }
        // R1/RB/E - Navigate to next tab
        else if (Input.isTriggered('pagedown')) {
            this.processNextTab();
        }
    }
};

/**
 * Process navigation to the previous tab.
 * Wraps around to the last tab if at the first tab.
 */
CY_Window_TabBar.prototype.processPreviousTab = function() {
    var index = this.index();
    var maxItems = this.maxItems();
    
    // Wrap around: if at first tab, go to last tab
    var newIndex = (index - 1 + maxItems) % maxItems;
    
    this.select(newIndex);
    SoundManager.playCursor();
};

/**
 * Process navigation to the next tab.
 * Wraps around to the first tab if at the last tab.
 */
CY_Window_TabBar.prototype.processNextTab = function() {
    var index = this.index();
    var maxItems = this.maxItems();
    
    // Wrap around: if at last tab, go to first tab
    var newIndex = (index + 1) % maxItems;
    
    this.select(newIndex);
    SoundManager.playCursor();
};

/**
 * Override cursorLeft to wrap around for horizontal navigation.
 * @param {boolean} wrap - Whether to wrap around (always true for tabs)
 */
CY_Window_TabBar.prototype.cursorLeft = function(wrap) {
    this.processPreviousTab();
};

/**
 * Override cursorRight to wrap around for horizontal navigation.
 * @param {boolean} wrap - Whether to wrap around (always true for tabs)
 */
CY_Window_TabBar.prototype.cursorRight = function(wrap) {
    this.processNextTab();
};

//-----------------------------------------------------------------------------
// Override highlight for tab-specific styling
//-----------------------------------------------------------------------------

/**
 * Override refreshHighlight to use tab-specific styling.
 * Tabs use a more subtle highlight without the left border accent.
 * @param {number} w - Width of the highlight
 * @param {number} h - Height of the highlight
 */
CY_Window_TabBar.prototype.refreshHighlight = function(w, h) {
    var bmp = this._highlightSprite.bitmap;
    
    // Resize bitmap if dimensions changed
    if (bmp.width !== w || bmp.height !== h) {
        bmp.resize(w, h);
    }
    
    bmp.clear();
    
    // Draw very subtle background highlight for tabs
    // Tabs primarily use the underline for selection indication
    CY_System.drawCutCornerRect(
        bmp, 
        0, 
        0, 
        w, 
        h, 
        'rgba(0, 240, 255, 0.08)', 
        6
    );
};

//-----------------------------------------------------------------------------
// Mouse Click Handling - Allow clicking tabs even when not active
//-----------------------------------------------------------------------------

/**
 * Check if a point is inside the tab bar frame.
 * @param {number} x - Screen X coordinate
 * @param {number} y - Screen Y coordinate
 * @returns {boolean} True if point is inside
 */
CY_Window_TabBar.prototype.isTouchedInside = function(x, y) {
    var wx = this.canvasToLocalX(x);
    var wy = this.canvasToLocalY(y);
    return wx >= 0 && wy >= 0 && wx < this.width && wy < this.height;
};

/**
 * Get the tab index at a screen position.
 * @param {number} x - Screen X coordinate
 * @param {number} y - Screen Y coordinate
 * @returns {number} Tab index or -1 if not on a tab
 */
CY_Window_TabBar.prototype.getTabIndexAt = function(x, y) {
    var localX = this.canvasToLocalX(x) - this.padding;
    var localY = this.canvasToLocalY(y) - this.padding;
    
    if (localX < 0 || localY < 0) return -1;
    
    for (var i = 0; i < this.maxItems(); i++) {
        var rect = this.itemRect(i);
        if (localX >= rect.x && localX < rect.x + rect.width &&
            localY >= rect.y && localY < rect.y + rect.height) {
            return i;
        }
    }
    return -1;
};



//-----------------------------------------------------------------------------

//=============================================================================
// CY_Window_OptionsList.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Options List Window Class
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Window_OptionsList - Scrollable options list with various control types.
 * Extends CY_Window_Selectable with support for:
 * - Toggle controls (ON/OFF)
 * - Slider controls (0-100)
 * - Spinner controls (multi-choice with arrows)
 * - Button controls (action triggers)
 * - Header controls (section labels, non-interactive)
 *
 * This plugin requires CY_System.js and CY_Window_Selectable.js to be loaded first.
 *
 * Requirements fulfilled:
 * - 6.1: ON/OFF toggle controls
 * - 6.2: Slider controls for volume and similar values (0-100)
 * - 6.3: Multi-choice spinner controls with left/right arrows
 * - 6.4: Button controls that trigger actions
 * - 6.5: Slider adjustment with left/right input
 * - 6.6: Toggle switching with confirm or left/right input
 * - 6.7: Spinner cycling with left/right input
 * - 6.8: Section headers for grouping options
 * - 7.4: Toggle visual distinction (cyan ON, dark red OFF)
 */

//-----------------------------------------------------------------------------
// CY_Window_OptionsList
//
// The scrollable options list window with various control types.
//-----------------------------------------------------------------------------

function CY_Window_OptionsList() {
    this.initialize.apply(this, arguments);
}

CY_Window_OptionsList.prototype = Object.create(CY_Window_Selectable.prototype);
CY_Window_OptionsList.prototype.constructor = CY_Window_OptionsList;

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

/**
 * Initialize the options list window.
 * @param {number} x - X position of the window
 * @param {number} y - Y position of the window
 * @param {number} width - Width of the window
 * @param {number} height - Height of the window
 */
CY_Window_OptionsList.prototype.initialize = function(x, y, width, height) {
    this._options = [];
    CY_Window_Selectable.prototype.initialize.call(this, x, y, width, height);
};


//-----------------------------------------------------------------------------
// Option Type Constants
//-----------------------------------------------------------------------------

/**
 * Toggle control type - ON/OFF switch
 * Requirement 6.1
 */
CY_Window_OptionsList.TYPE_TOGGLE = 'toggle';

/**
 * Slider control type - 0-100 range
 * Requirement 6.2
 */
CY_Window_OptionsList.TYPE_SLIDER = 'slider';

/**
 * Spinner control type - multi-choice with arrows
 * Requirement 6.3
 */
CY_Window_OptionsList.TYPE_SPINNER = 'spinner';

/**
 * Button control type - action trigger
 * Requirement 6.4
 */
CY_Window_OptionsList.TYPE_BUTTON = 'button';

/**
 * Header control type - section label, non-interactive
 * Requirement 6.8
 */
CY_Window_OptionsList.TYPE_HEADER = 'header';

//-----------------------------------------------------------------------------
// Option Management
//-----------------------------------------------------------------------------

/**
 * Set the options to display in the list.
 * @param {Array} options - Array of option objects
 * Each option object should have:
 *   - type: One of TYPE_TOGGLE, TYPE_SLIDER, TYPE_SPINNER, TYPE_BUTTON, TYPE_HEADER
 *   - label: Display text for the option
 *   - symbol: ConfigManager property name (for value storage)
 *   - choices: Array of choice strings (for TYPE_SPINNER)
 *   - max: Maximum value (for TYPE_SPINNER without choices)
 */
CY_Window_OptionsList.prototype.setOptions = function(options) {
    this._options = options || [];
    this.refresh();
    this.select(this.findFirstSelectable());
};

/**
 * Find the first selectable (non-header) option index.
 * @returns {number} Index of first selectable option, or 0 if none found
 */
CY_Window_OptionsList.prototype.findFirstSelectable = function() {
    for (var i = 0; i < this._options.length; i++) {
        if (this._options[i].type !== CY_Window_OptionsList.TYPE_HEADER) {
            return i;
        }
    }
    return 0;
};

/**
 * Get the total number of options.
 * @returns {number} Number of options
 */
CY_Window_OptionsList.prototype.maxItems = function() {
    return this._options.length;
};

/**
 * Get an option by index.
 * @param {number} index - Option index
 * @returns {Object} Option object or null
 */
CY_Window_OptionsList.prototype.option = function(index) {
    return this._options[index] || null;
};

//-----------------------------------------------------------------------------
// Drawing - Main Dispatcher
//-----------------------------------------------------------------------------

/**
 * Draw an option item based on its type.
 * Dispatches to the appropriate draw method for each option type.
 * @param {number} index - Option index to draw
 */
CY_Window_OptionsList.prototype.drawItem = function(index) {
    var opt = this.option(index);
    if (!opt) return;
    
    var rect = this.itemRectForText(index);
    var isSelected = (index === this.index());
    
    switch (opt.type) {
        case CY_Window_OptionsList.TYPE_HEADER:
            this.drawHeader(opt, rect);
            break;
        case CY_Window_OptionsList.TYPE_TOGGLE:
            this.drawToggle(opt, rect, isSelected);
            break;
        case CY_Window_OptionsList.TYPE_SLIDER:
            this.drawSlider(opt, rect, isSelected);
            break;
        case CY_Window_OptionsList.TYPE_SPINNER:
            this.drawSpinner(opt, rect, isSelected);
            break;
        case CY_Window_OptionsList.TYPE_BUTTON:
            this.drawButton(opt, rect, isSelected);
            break;
    }
};


//-----------------------------------------------------------------------------
// Drawing - Header
// Requirement 6.8: Section headers for grouping options
//-----------------------------------------------------------------------------

/**
 * Draw a header option (section label).
 * Headers use smaller font and are non-interactive.
 * @param {Object} opt - Option object
 * @param {Object} rect - Drawing rectangle
 */
CY_Window_OptionsList.prototype.drawHeader = function(opt, rect) {
    this.changeTextColor(CY_System.Colors.white);
    this.contents.fontSize = 20;
    this.drawText(opt.label, rect.x, rect.y, rect.width, 'left');
    this.resetFontSettings();
};

//-----------------------------------------------------------------------------
// Drawing - Toggle Control
// Requirement 6.1: ON/OFF toggle controls
// Requirement 7.4: Toggle visual distinction (cyan ON, dark red OFF)
//-----------------------------------------------------------------------------

/**
 * Draw a toggle control with OFF/ON buttons.
 * OFF button has cut corner on bottom-LEFT, ON button has cut corner on bottom-RIGHT.
 * @param {Object} opt - Option object
 * @param {Object} rect - Drawing rectangle
 * @param {boolean} isSelected - Whether this option is currently selected
 */
CY_Window_OptionsList.prototype.drawToggle = function(opt, rect, isSelected) {
    var labelWidth = rect.width * 0.5;
    var controlWidth = rect.width * 0.5;
    var controlX = rect.x + labelWidth;
    
    // Draw label on left
    this.changeTextColor(isSelected ? CY_System.Colors.cyan : CY_System.Colors.lightRed);
    this.drawText(opt.label, rect.x, rect.y, labelWidth, 'left');
    
    // Get current value from ConfigManager
    var value = this.getConfigValue(opt.symbol);
    var btnWidth = controlWidth / 2 - 4;
    var btnHeight = rect.height - 8;
    var btnY = rect.y + 4;
    
    // Draw OFF button (cut corner on bottom-LEFT)
    var offColor = !value ? CY_System.Colors.darkRed : 'rgba(50,50,50,0.5)';
    CY_System.drawCutCornerRectLeft(this.contents, controlX, btnY, btnWidth, btnHeight, offColor, 6);
    this.changeTextColor(!value ? CY_System.Colors.white : CY_System.Colors.inactiveText);
    this.drawText('OFF', controlX, rect.y, btnWidth, 'center');
    
    // Draw ON button (cut corner on bottom-RIGHT)
    var onColor = value ? CY_System.Colors.cyan : 'rgba(50,50,50,0.5)';
    CY_System.drawCutCornerRect(this.contents, controlX + btnWidth + 8, btnY, btnWidth, btnHeight, onColor, 6);
    this.changeTextColor(value ? CY_System.Colors.white : CY_System.Colors.inactiveText);
    this.drawText('ON', controlX + btnWidth + 8, rect.y, btnWidth, 'center');
};

//-----------------------------------------------------------------------------
// Drawing - Slider Control
// Requirement 6.2: Slider controls for volume and similar values (0-100)
//-----------------------------------------------------------------------------

/**
 * Draw a slider control with track and fill.
 * @param {Object} opt - Option object
 * @param {Object} rect - Drawing rectangle
 * @param {boolean} isSelected - Whether this option is currently selected
 */
CY_Window_OptionsList.prototype.drawSlider = function(opt, rect, isSelected) {
    var labelWidth = rect.width * 0.4;
    var controlWidth = rect.width * 0.6;
    var controlX = rect.x + labelWidth;
    
    // Draw label on left
    this.changeTextColor(isSelected ? CY_System.Colors.cyan : CY_System.Colors.lightRed);
    this.drawText(opt.label, rect.x, rect.y, labelWidth, 'left');
    
    // Get current value from ConfigManager
    var value = this.getConfigValue(opt.symbol);
    var trackY = rect.y + rect.height / 2 - 4;
    var trackWidth = controlWidth - 60;
    var trackHeight = 8;
    
    // Draw background track
    this.contents.fillRect(controlX, trackY, trackWidth, trackHeight, 'rgba(50,50,50,0.8)');
    
    // Draw filled portion (cyan)
    var fillWidth = Math.floor(trackWidth * (value / 100));
    this.contents.fillRect(controlX, trackY, fillWidth, trackHeight, CY_System.Colors.cyan);
    
    // Draw value text
    this.changeTextColor(CY_System.Colors.white);
    this.drawText(value.toString(), controlX + trackWidth + 10, rect.y, 50, 'center');
};

//-----------------------------------------------------------------------------
// Drawing - Spinner Control
// Requirement 6.3: Multi-choice spinner controls with left/right arrows
//-----------------------------------------------------------------------------

/**
 * Draw a spinner control with left/right arrows.
 * @param {Object} opt - Option object
 * @param {Object} rect - Drawing rectangle
 * @param {boolean} isSelected - Whether this option is currently selected
 */
CY_Window_OptionsList.prototype.drawSpinner = function(opt, rect, isSelected) {
    var labelWidth = rect.width * 0.4;
    var controlWidth = rect.width * 0.6;
    var controlX = rect.x + labelWidth;
    
    // Draw label on left
    this.changeTextColor(isSelected ? CY_System.Colors.cyan : CY_System.Colors.lightRed);
    this.drawText(opt.label, rect.x, rect.y, labelWidth, 'left');
    
    // Get current value from ConfigManager
    var value = this.getConfigValue(opt.symbol);
    var choices = opt.choices || [];
    var displayText = choices[value] !== undefined ? choices[value] : value.toString();
    
    // Draw left arrow
    this.changeTextColor(CY_System.Colors.cyan);
    this.drawText('<', controlX, rect.y, 20, 'center');
    
    // Draw current value
    this.changeTextColor(CY_System.Colors.white);
    this.drawText(displayText, controlX + 20, rect.y, controlWidth - 40, 'center');
    
    // Draw right arrow
    this.changeTextColor(CY_System.Colors.cyan);
    this.drawText('>', controlX + controlWidth - 20, rect.y, 20, 'center');
};

//-----------------------------------------------------------------------------
// Drawing - Button Control
// Requirement 6.4: Button controls that trigger actions
//-----------------------------------------------------------------------------

/**
 * Draw a button control with cut corner background.
 * @param {Object} opt - Option object
 * @param {Object} rect - Drawing rectangle
 * @param {boolean} isSelected - Whether this option is currently selected
 */
CY_Window_OptionsList.prototype.drawButton = function(opt, rect, isSelected) {
    var btnWidth = rect.width / 2;
    var btnX = rect.x + rect.width / 4;
    var btnY = rect.y + 4;
    var btnHeight = rect.height - 8;
    
    // Draw button background with cut corner
    var btnColor = isSelected ? CY_System.Colors.cyan : 'rgba(50,50,50,0.8)';
    CY_System.drawCutCornerRect(this.contents, btnX, btnY, btnWidth, btnHeight, btnColor, 8);
    
    // Draw button label centered
    this.changeTextColor(CY_System.Colors.white);
    this.drawText(opt.label, rect.x, rect.y, rect.width, 'center');
};


//-----------------------------------------------------------------------------
// Navigation - Skip Headers
// Requirement 6.8: Headers are non-interactive
//-----------------------------------------------------------------------------

/**
 * Override cursorDown to skip header options.
 * @param {boolean} wrap - Whether to wrap around at the end
 */
CY_Window_OptionsList.prototype.cursorDown = function(wrap) {
    var index = this.index();
    var maxItems = this.maxItems();
    var startIndex = index;
    
    if (maxItems === 0) return;
    
    do {
        index = (index + 1) % maxItems;
        // Prevent infinite loop if all items are headers
        if (index === startIndex) break;
    } while (this.option(index) && this.option(index).type === CY_Window_OptionsList.TYPE_HEADER);
    
    this.select(index);
};

/**
 * Override cursorUp to skip header options.
 * @param {boolean} wrap - Whether to wrap around at the beginning
 */
CY_Window_OptionsList.prototype.cursorUp = function(wrap) {
    var index = this.index();
    var maxItems = this.maxItems();
    var startIndex = index;
    
    if (maxItems === 0) return;
    
    do {
        index = (index - 1 + maxItems) % maxItems;
        // Prevent infinite loop if all items are headers
        if (index === startIndex) break;
    } while (this.option(index) && this.option(index).type === CY_Window_OptionsList.TYPE_HEADER);
    
    this.select(index);
};

//-----------------------------------------------------------------------------
// Value Change Handling
// Requirement 6.5: Slider adjustment with left/right input
// Requirement 6.6: Toggle switching with confirm or left/right input
// Requirement 6.7: Spinner cycling with left/right input
//-----------------------------------------------------------------------------

/**
 * Override cursorRight to modify option values.
 * @param {boolean} wrap - Whether to wrap around
 */
CY_Window_OptionsList.prototype.cursorRight = function(wrap) {
    this.changeOptionValue(1);
};

/**
 * Override cursorLeft to modify option values.
 * @param {boolean} wrap - Whether to wrap around
 */
CY_Window_OptionsList.prototype.cursorLeft = function(wrap) {
    this.changeOptionValue(-1);
};

/**
 * Change the value of the currently selected option.
 * Handles type-specific value modification logic.
 * @param {number} direction - Direction of change (1 for increase, -1 for decrease)
 */
CY_Window_OptionsList.prototype.changeOptionValue = function(direction) {
    var opt = this.option(this.index());
    if (!opt) return;
    
    // Headers and buttons don't have values to change via left/right
    if (opt.type === CY_Window_OptionsList.TYPE_HEADER) return;
    if (opt.type === CY_Window_OptionsList.TYPE_BUTTON) return;
    
    var value = this.getConfigValue(opt.symbol);
    var changed = false;
    
    switch (opt.type) {
        case CY_Window_OptionsList.TYPE_TOGGLE:
            // Toggle: right = ON (true), left = OFF (false)
            var newValue = direction > 0;
            if (value !== newValue) {
                this.setConfigValue(opt.symbol, newValue);
                changed = true;
            }
            break;
            
        case CY_Window_OptionsList.TYPE_SLIDER:
            // Slider: adjust by 10, clamp to 0-100
            var step = opt.step || 10;
            value = (value + direction * step).clamp(0, 100);
            this.setConfigValue(opt.symbol, value);
            changed = true;
            break;
            
        case CY_Window_OptionsList.TYPE_SPINNER:
            // Spinner: cycle through choices
            var max = (opt.choices ? opt.choices.length : opt.max) || 1;
            value = (value + direction + max) % max;
            this.setConfigValue(opt.symbol, value);
            changed = true;
            break;
    }
    
    if (changed) {
        SoundManager.playCursor();
        this.redrawItem(this.index());
    }
};

/**
 * Override processOk to handle toggle and button activation.
 * Requirement 6.6: Toggle switching with confirm input
 */
CY_Window_OptionsList.prototype.processOk = function() {
    var opt = this.option(this.index());
    if (!opt) return;
    
    switch (opt.type) {
        case CY_Window_OptionsList.TYPE_TOGGLE:
            // Toggle: flip the value
            var value = this.getConfigValue(opt.symbol);
            this.setConfigValue(opt.symbol, !value);
            SoundManager.playCursor();
            this.redrawItem(this.index());
            break;
            
        case CY_Window_OptionsList.TYPE_BUTTON:
            // Button: call the ok handler
            SoundManager.playOk();
            this.updateInputData();
            this.deactivate();
            this.callOkHandler();
            break;
            
        case CY_Window_OptionsList.TYPE_HEADER:
            // Headers do nothing on OK
            break;
            
        default:
            // Other types: play cursor sound
            SoundManager.playCursor();
            break;
    }
};

//-----------------------------------------------------------------------------
// ConfigManager Integration
// Requirement 9.2: Read current values from ConfigManager
// Requirement 9.4: Use existing RPG Maker ConfigManager system
//-----------------------------------------------------------------------------

/**
 * Get a configuration value from ConfigManager.
 * @param {string} symbol - ConfigManager property name
 * @returns {*} The configuration value
 */
CY_Window_OptionsList.prototype.getConfigValue = function(symbol) {
    if (ConfigManager[symbol] !== undefined) {
        return ConfigManager[symbol];
    }
    return 0;
};

/**
 * Set a configuration value in ConfigManager.
 * @param {string} symbol - ConfigManager property name
 * @param {*} value - The value to set
 */
CY_Window_OptionsList.prototype.setConfigValue = function(symbol, value) {
    ConfigManager[symbol] = value;
};

//-----------------------------------------------------------------------------
// Utility Methods
//-----------------------------------------------------------------------------

/**
 * Get the current option object.
 * @returns {Object} Current option or null
 */
CY_Window_OptionsList.prototype.currentOption = function() {
    return this.option(this.index());
};

/**
 * Get the symbol of the current option.
 * @returns {string} Current option symbol or empty string
 */
CY_Window_OptionsList.prototype.currentSymbol = function() {
    var opt = this.currentOption();
    return opt ? opt.symbol : '';
};

/**
 * Check if the current option is a specific type.
 * @param {string} type - Option type to check
 * @returns {boolean} True if current option matches the type
 */
CY_Window_OptionsList.prototype.isCurrentType = function(type) {
    var opt = this.currentOption();
    return opt && opt.type === type;
};

//-----------------------------------------------------------------------------
// Subtle Highlight Override for Settings
//-----------------------------------------------------------------------------

/**
 * Override refreshHighlight for subtle corner hints instead of full highlight.
 * Settings menu uses L-shaped corner hints for a more subtle selection indication.
 * @param {number} w - Width of the highlight area
 * @param {number} h - Height of the highlight area
 */
CY_Window_OptionsList.prototype.refreshHighlight = function(w, h) {
    var bmp = this._highlightSprite.bitmap;
    
    // Resize bitmap if dimensions changed
    if (bmp.width !== w || bmp.height !== h) {
        bmp.resize(w, h);
    }
    
    bmp.clear();
    
    // Draw very subtle background (0.1 opacity)
    CY_System.drawCutCornerRect(
        bmp, 
        0, 
        0, 
        w, 
        h, 
        'rgba(92, 245, 250, 0.08)', // Very subtle cyan
        6
    );
    
    // Draw L-shaped corner hints instead of full border
    CY_System.drawCornerHints(
        bmp,
        0,
        0,
        w,
        h,
        'rgba(92, 245, 250, 0.5)', // Cyan with some opacity
        10, // Corner size
        2   // Line width
    );
};

//-----------------------------------------------------------------------------
// Mouse/Touch Click Handling for Controls
//-----------------------------------------------------------------------------

/**
 * Override processTouch to handle clicks on toggle buttons and sliders.
 */
CY_Window_OptionsList.prototype.processTouch = function() {
    if (this.isOpenAndActive()) {
        if (TouchInput.isTriggered() && this.isTouchedInsideFrame()) {
            this._touching = true;
            this.onTouch(true);
        } else if (TouchInput.isCancelled()) {
            if (this.isCancelEnabled()) {
                this.processCancel();
            }
        }
        if (this._touching) {
            if (TouchInput.isPressed()) {
                this.onTouch(false);
            } else {
                this._touching = false;
            }
        }
    } else {
        this._touching = false;
    }
};

/**
 * Handle touch/click on the options list.
 * Detects clicks on toggle buttons (OFF/ON) and slider tracks.
 * @param {boolean} triggered - Whether this is a new touch
 */
CY_Window_OptionsList.prototype.onTouch = function(triggered) {
    var lastIndex = this.index();
    var x = this.canvasToLocalX(TouchInput.x);
    var y = this.canvasToLocalY(TouchInput.y);
    var hitIndex = this.hitTest(x, y);
    
    if (hitIndex >= 0) {
        if (hitIndex !== this.index()) {
            // Skip headers when clicking
            var opt = this.option(hitIndex);
            if (opt && opt.type !== CY_Window_OptionsList.TYPE_HEADER) {
                this.select(hitIndex);
            }
        }
        
        if (triggered) {
            // Check if we clicked on a control element
            this.processControlClick(hitIndex, x, y);
        }
    }
};

/**
 * Process a click on a control element (toggle button or slider).
 * @param {number} index - The option index that was clicked
 * @param {number} x - Local X coordinate of the click
 * @param {number} y - Local Y coordinate of the click
 */
CY_Window_OptionsList.prototype.processControlClick = function(index, x, y) {
    var opt = this.option(index);
    if (!opt) return;
    
    var rect = this.itemRectForText(index);
    
    switch (opt.type) {
        case CY_Window_OptionsList.TYPE_TOGGLE:
            this.processToggleClick(opt, rect, x);
            break;
        case CY_Window_OptionsList.TYPE_SLIDER:
            this.processSliderClick(opt, rect, x);
            break;
        case CY_Window_OptionsList.TYPE_SPINNER:
            this.processSpinnerClick(opt, rect, x);
            break;
        case CY_Window_OptionsList.TYPE_BUTTON:
            this.processOk();
            break;
    }
};

/**
 * Process a click on a toggle control.
 * Clicking OFF button sets value to false, clicking ON button sets value to true.
 * @param {Object} opt - The option object
 * @param {Object} rect - The item rectangle
 * @param {number} x - Local X coordinate of the click
 */
CY_Window_OptionsList.prototype.processToggleClick = function(opt, rect, x) {
    var labelWidth = rect.width * 0.5;
    var controlX = rect.x + labelWidth;
    var controlWidth = rect.width * 0.5;
    var btnWidth = controlWidth / 2 - 4;
    
    // Check if click is in the control area (right half)
    if (x >= controlX) {
        var relativeX = x - controlX;
        var currentValue = this.getConfigValue(opt.symbol);
        
        // OFF button area (left side of control)
        if (relativeX < btnWidth) {
            if (currentValue !== false) {
                this.setConfigValue(opt.symbol, false);
                SoundManager.playCursor();
                this.redrawItem(this.index());
            }
        }
        // ON button area (right side of control, after gap)
        else if (relativeX >= btnWidth + 8 && relativeX < btnWidth * 2 + 8) {
            if (currentValue !== true) {
                this.setConfigValue(opt.symbol, true);
                SoundManager.playCursor();
                this.redrawItem(this.index());
            }
        }
    }
};

/**
 * Process a click on a slider control.
 * Clicking on the slider track sets the value based on click position,
 * or cycles through step values if step is defined.
 * @param {Object} opt - The option object
 * @param {Object} rect - The item rectangle
 * @param {number} x - Local X coordinate of the click
 */
CY_Window_OptionsList.prototype.processSliderClick = function(opt, rect, x) {
    var labelWidth = rect.width * 0.4;
    var controlX = rect.x + labelWidth;
    var trackWidth = (rect.width * 0.6) - 60;
    
    // Check if click is in the slider track area
    if (x >= controlX && x < controlX + trackWidth) {
        var step = opt.step || 20;
        var currentValue = this.getConfigValue(opt.symbol);
        
        // Cycle to next step value
        var newValue = currentValue + step;
        if (newValue > 100) {
            newValue = 0;
        }
        
        this.setConfigValue(opt.symbol, newValue);
        SoundManager.playCursor();
        this.redrawItem(this.index());
    }
};

/**
 * Process a click on a spinner control.
 * Clicking left arrow decreases, clicking right arrow increases.
 * @param {Object} opt - The option object
 * @param {Object} rect - The item rectangle
 * @param {number} x - Local X coordinate of the click
 */
CY_Window_OptionsList.prototype.processSpinnerClick = function(opt, rect, x) {
    var labelWidth = rect.width * 0.4;
    var controlX = rect.x + labelWidth;
    var controlWidth = rect.width * 0.6;
    
    // Check if click is in the control area
    if (x >= controlX) {
        var relativeX = x - controlX;
        
        // Left arrow area (first 30px)
        if (relativeX < 30) {
            this.changeOptionValue(-1);
        }
        // Right arrow area (last 30px)
        else if (relativeX >= controlWidth - 30) {
            this.changeOptionValue(1);
        }
    }
};



//-----------------------------------------------------------------------------

//=============================================================================
// CY_Window_ActionBar.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Action Bar Window
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Window_ActionBar - Bottom action bar showing context-sensitive controls.
 * Extends CY_Window_Base with Cyberpunk styling.
 *
 * Features:
 * - Positioned at bottom of screen
 * - Displays button/label pairs for available actions
 * - Right-aligned action display
 * - Colored circular button icons (B=red, A=blue, X=green, Y=yellow)
 * - Supports gamepad button icons and keyboard key labels
 *
 * This plugin requires CY_System.js and CY_Window_Base.js to be loaded first.
 *
 * Requirements fulfilled:
 * - 5.6: Display bottom action bar showing available controls
 * - 8.3: Display gamepad button icons when using gamepad
 * - 8.4: Display keyboard key labels when using keyboard/mouse
 */

//-----------------------------------------------------------------------------
// CY_Window_ActionBar
//
// Bottom action bar showing context-sensitive controls.
//-----------------------------------------------------------------------------

function CY_Window_ActionBar() {
    this.initialize.apply(this, arguments);
}

CY_Window_ActionBar.prototype = Object.create(CY_Window_Base.prototype);
CY_Window_ActionBar.prototype.constructor = CY_Window_ActionBar;

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

/**
 * Initialize the action bar window.
 * Positions at bottom of screen with full width.
 */
CY_Window_ActionBar.prototype.initialize = function() {
    var width = Graphics.width; // Full screen width
    var height = 48;
    var y = Graphics.height - height;
    this._actions = [];
    this._lastInputType = null;
    CY_Window_Base.prototype.initialize.call(this, 0, y, width, height);
    this.refresh();
};

//-----------------------------------------------------------------------------
// Input Detection
//-----------------------------------------------------------------------------

/**
 * Check if using gamepad input.
 * @returns {boolean} True if last input was from gamepad
 */
CY_Window_ActionBar.prototype.isGamepadInput = function() {
    // Check if gamepad is connected and was last used
    if (Input._gamepadStates && Input._gamepadStates.length > 0) {
        for (var i = 0; i < Input._gamepadStates.length; i++) {
            if (Input._gamepadStates[i]) return true;
        }
    }
    return false;
};

/**
 * Get keyboard key label for a button.
 * @param {string} button - Gamepad button identifier
 * @returns {string} Keyboard equivalent
 */
CY_Window_ActionBar.prototype.getKeyboardLabel = function(button) {
    switch (button) {
        case 'A': return 'Z';      // Confirm
        case 'B': return 'X';      // Cancel
        case 'X': return 'A';      // Menu
        case 'Y': return 'S';      // Special
        case 'L1': return 'Q';     // Page up
        case 'R1': return 'E';     // Page down
        default: return button;
    }
};

//-----------------------------------------------------------------------------
// Update
//-----------------------------------------------------------------------------

/**
 * Update the action bar.
 * Refreshes display if input type changes.
 */
CY_Window_ActionBar.prototype.update = function() {
    CY_Window_Base.prototype.update.call(this);
    
    // Check for input type change
    var currentInputType = this.isGamepadInput() ? 'gamepad' : 'keyboard';
    if (this._lastInputType !== currentInputType) {
        this._lastInputType = currentInputType;
        this.refresh();
    }
};

/**
 * Set the actions to display in the action bar.
 * @param {Array} actions - Array of action objects with button and label properties
 *                          Example: [{button: 'B', label: 'Close'}, {button: 'Y', label: 'Defaults'}]
 */
CY_Window_ActionBar.prototype.setActions = function(actions) {
    this._actions = actions || [];
    this.refresh();
};

/**
 * Refresh the action bar display.
 * Draws all actions right-aligned with button icons and labels.
 */
CY_Window_ActionBar.prototype.refresh = function() {
    if (!this.contents) return;
    this.contents.clear();
    
    var useGamepad = this.isGamepadInput();
    
    // Use smaller font for action bar
    this.contents.fontSize = 14;
    
    // Start from right side with padding (80px to avoid edge glitch effect)
    var x = this.contentsWidth() - 80;
    var btnSize = 22;
    var baseY = Math.floor((this.contentsHeight() - btnSize) / 2); // Center vertically
    
    // Draw actions from right to left (last action appears rightmost)
    for (var i = this._actions.length - 1; i >= 0; i--) {
        var action = this._actions[i];
        var displayButton = useGamepad ? action.button : this.getKeyboardLabel(action.button);
        var labelWidth = this.textWidth(action.label) + 8;
        
        // Draw label aligned with button baseline
        this.changeTextColor(CY_System.Colors.white);
        this.drawText(action.label, x - labelWidth, baseY - 9, labelWidth, 'right');
        
        // Move x position for button icon
        x -= labelWidth + 6;
        
        // Draw button icon (circular with letter)
        this.drawButtonIcon(action.button, displayButton, x - btnSize, baseY);
        
        // Move x position for next action with spacing
        x -= btnSize + 16;
    }
    
    // Reset font size
    this.resetFontSettings();
};

/**
 * Draw a circular button icon with the button letter.
 * All buttons use cyan (#5FFAFF) background.
 * @param {string} buttonType - The original button type (for reference)
 * @param {string} displayText - The text to display (gamepad or keyboard)
 * @param {number} x - X position to draw at
 * @param {number} y - Y position to draw at
 */
CY_Window_ActionBar.prototype.drawButtonIcon = function(buttonType, displayText, x, y) {
    var size = 22;
    
    // Draw circular button background - all cyan
    var ctx = this.contents._context;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#5FFAFF'; // Cyan for all buttons
    ctx.fill();
    ctx.restore();
    this.contents._baseTexture.update();
    
    // Draw button letter centered in circle with dark text for contrast
    var originalFontSize = this.contents.fontSize;
    this.contents.fontSize = 11;
    this.changeTextColor('#000000'); // Dark text on cyan background
    // Center text both horizontally and vertically in the circle
    // Offset by ~3px to account for font baseline
    this.drawText(displayText, x, y - 8, size, 'center');
    this.contents.fontSize = originalFontSize;
};

/**
 * Get the color for a specific button.
 * Uses standard gamepad button colors:
 * - B (cancel): Red
 * - A (confirm): Blue
 * - X: Green
 * - Y (special): Yellow
 * @param {string} button - The button identifier
 * @returns {string} The color for the button
 */
CY_Window_ActionBar.prototype.getButtonColor = function(button) {
    switch (button) {
        case 'B': return '#e74c3c';  // Red (close/cancel)
        case 'A': return '#3498db';  // Blue (select/confirm)
        case 'X': return '#2ecc71';  // Green
        case 'Y': return '#f1c40f';  // Yellow (defaults/special)
        default: return CY_System.Colors.inactiveText;
    }
};

/**
 * Get the window height.
 * @returns {number} The height of the action bar
 */
CY_Window_ActionBar.prototype.windowHeight = function() {
    return 48;
};

/**
 * Standard padding for the action bar.
 * @returns {number} The padding value
 */
CY_Window_ActionBar.prototype.standardPadding = function() {
    return 8;
};

/**
 * Clear all actions from the action bar.
 */
CY_Window_ActionBar.prototype.clearActions = function() {
    this._actions = [];
    this.refresh();
};

/**
 * Add a single action to the action bar.
 * @param {string} button - The button identifier
 * @param {string} label - The label text for the action
 */
CY_Window_ActionBar.prototype.addAction = function(button, label) {
    this._actions.push({ button: button, label: label });
    this.refresh();
};


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Window_SaveList.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Save List Window
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Window_SaveList - Scrollable save slot list with Cyberpunk styling.
 * Each save entry has:
 * - Cut corner container (bottom-right)
 * - Red border (#351218), cyan when selected
 * - Dark background (#0D0D17)
 * - Save info: slot number, playtime, location
 *
 * This plugin requires CY_System.js and CY_Window_Selectable.js.
 */

//-----------------------------------------------------------------------------
// CY_Window_SaveList
//
// Save slot list window with Cyberpunk styling.
//-----------------------------------------------------------------------------

function CY_Window_SaveList() {
    this.initialize.apply(this, arguments);
}

CY_Window_SaveList.prototype = Object.create(CY_Window_Selectable.prototype);
CY_Window_SaveList.prototype.constructor = CY_Window_SaveList;

//-----------------------------------------------------------------------------
// Constants
//-----------------------------------------------------------------------------

CY_Window_SaveList.SLOT_HEIGHT = 80; // Increased for party faces
CY_Window_SaveList.MAX_SAVES = 20;
CY_Window_SaveList.BORDER_COLOR = '#351218';
CY_Window_SaveList.BORDER_COLOR_SELECTED = '#5CF5FA'; // Cyan
CY_Window_SaveList.BG_COLOR = '#0D0D17';

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

CY_Window_SaveList.prototype.initialize = function (x, y, width, height) {
    this._saveInfo = [];
    this.loadAllSaveInfo();
    CY_Window_Selectable.prototype.initialize.call(this, x, y, width, height);
    this.refresh();
};

CY_Window_SaveList.prototype.loadAllSaveInfo = function () {
    this._saveInfo = [];
    for (var i = 1; i <= CY_Window_SaveList.MAX_SAVES; i++) {
        var info = DataManager.loadSavefileInfo(i);
        this._saveInfo.push(info);
    }
};

//-----------------------------------------------------------------------------
// Layout
//-----------------------------------------------------------------------------

CY_Window_SaveList.prototype.maxItems = function () {
    return CY_Window_SaveList.MAX_SAVES;
};

CY_Window_SaveList.prototype.itemHeight = function () {
    return CY_Window_SaveList.SLOT_HEIGHT;
};

CY_Window_SaveList.prototype.maxCols = function () {
    return 1;
};

//-----------------------------------------------------------------------------
// Drawing
//-----------------------------------------------------------------------------

CY_Window_SaveList.prototype.drawItem = function (index) {
    var rect = this.itemRect(index);
    var info = this._saveInfo[index];
    var isSelected = (index === this.index());

    // Draw container background with cut corner
    this.drawSaveSlotBackground(rect, isSelected);

    // Draw save info
    this.drawSaveSlotContent(index, info, rect);
};

CY_Window_SaveList.prototype.drawSaveSlotBackground = function (rect, isSelected) {
    var x = rect.x + 2;
    var y = rect.y + 2;
    var w = rect.width - 4;
    var h = rect.height - 4;
    var cutSize = 10;
    var borderWidth = 2;

    var borderColor = isSelected ? CY_Window_SaveList.BORDER_COLOR_SELECTED : CY_Window_SaveList.BORDER_COLOR;
    var bgColor = CY_Window_SaveList.BG_COLOR;

    // Draw background
    CY_System.drawCutCornerRect(this.contents, x, y, w, h, bgColor, cutSize);

    // Draw border
    CY_System.drawCutCornerBorder(this.contents, x, y, w, h, borderColor, borderWidth, cutSize);
};

CY_Window_SaveList.prototype.drawSaveSlotContent = function (index, info, rect) {
    var x = rect.x + 12;
    var y = rect.y + 10;
    var w = rect.width - 24;
    var contentHeight = rect.height - 16;

    // Slot number (top left)
    this.contents.fontSize = 16;
    this.changeTextColor(CY_System.Colors.cyan);
    this.drawText('SLOT ' + (index + 1).toString().padStart(2, '0'), x, y, 80, 'left');

    if (info) {
        // Has save data

        // Playtime (top right, same line as slot)
        this.changeTextColor(CY_System.Colors.white);
        this.contents.fontSize = 14;
        if (info.playtime) {
            this.drawText(info.playtime, x, y, w, 'right');
        }

        // Party faces in the center
        var faceSize = 48;
        var faceY = y + 2;
        var faceStartX = x + 90;
        if (info.faces) {
            for (var i = 0; i < info.faces.length && i < 4; i++) {
                var faceData = info.faces[i];
                if (faceData[0]) {
                    this.drawFace(faceData[0], faceData[1], faceStartX + i * (faceSize + 4), faceY, faceSize, faceSize);
                }
            }
        }

        // Timestamp (bottom right)
        this.contents.fontSize = 12;
        this.changeTextColor(CY_System.Colors.inactiveText);
        if (info.timestamp) {
            var date = new Date(info.timestamp);
            var dateStr = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
            this.drawText(dateStr, x, y + contentHeight - 24, w, 'right');
        }
    } else {
        // Empty slot
        this.contents.fontSize = 14;
        this.changeTextColor(CY_System.Colors.inactiveText);
        this.drawText('- Empty -', x + 90, y + 20, w - 90, 'left');
    }

    this.resetFontSettings();
};

//-----------------------------------------------------------------------------
// Refresh
//-----------------------------------------------------------------------------

CY_Window_SaveList.prototype.refresh = function () {
    this.loadAllSaveInfo();
    CY_Window_Selectable.prototype.refresh.call(this);
};

//-----------------------------------------------------------------------------
// Override highlight for save slot styling
//-----------------------------------------------------------------------------

CY_Window_SaveList.prototype.refreshHighlight = function (w, h) {
    var bmp = this._highlightSprite.bitmap;

    if (bmp.width !== w || bmp.height !== h) {
        bmp.resize(w, h);
    }

    bmp.clear();

    // Very subtle glow effect for selected slot
    // The main selection indication is the cyan border drawn in drawItem
    CY_System.drawCutCornerRect(
        bmp,
        2,
        2,
        w - 4,
        h - 4,
        'rgba(92, 245, 250, 0.05)',
        10
    );
};

//-----------------------------------------------------------------------------
// Selection change triggers redraw for border color
//-----------------------------------------------------------------------------

CY_Window_SaveList.prototype.select = function (index) {
    var lastIndex = this._index;
    CY_Window_Selectable.prototype.select.call(this, index);

    // Redraw previous and current items to update border colors
    if (lastIndex >= 0 && lastIndex !== index) {
        this.redrawItem(lastIndex);
    }
    if (index >= 0) {
        this.redrawItem(index);
    }
};


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Window_TitleCommand.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Title Command Window
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Window_TitleCommand - Title screen command window with Cyberpunk styling.
 * Extends CY_Window_Selectable with Window_Command functionality mixed in.
 *
 * Features:
 * - Flat button styling without borders
 * - Cyan highlight for selected items
 * - Inactive text color for unselected items
 * - Left-side positioning (x=80, y=center)
 * - Commands: Continue (conditional), New Game, Load Game, Settings, Credits
 *
 * This plugin requires:
 * - CY_System.js
 * - CY_Window_Base.js
 * - CY_Window_Selectable.js
 *
 * Requirements fulfilled:
 * - 4.1: Flat buttons without borders
 * - 4.2: Continue, New Game, Load Game, Settings, Credits commands
 * - 4.3: Cyan highlight for selected items
 * - 4.4: Inactive text color for unselected items
 * - 4.5: Responds to keyboard, mouse, and gamepad input
 * - 4.6: Continue disabled/hidden when no save data exists
 */

//-----------------------------------------------------------------------------
// CY_Window_TitleCommand
//
// The title screen command window with Cyberpunk styling.
//-----------------------------------------------------------------------------

function CY_Window_TitleCommand() {
    this.initialize.apply(this, arguments);
}

CY_Window_TitleCommand.prototype = Object.create(CY_Window_Selectable.prototype);
CY_Window_TitleCommand.prototype.constructor = CY_Window_TitleCommand;

//-----------------------------------------------------------------------------
// Static Properties
//-----------------------------------------------------------------------------

/**
 * Stores the last selected command symbol for returning to the same position.
 */
CY_Window_TitleCommand._lastCommandSymbol = null;

/**
 * Reset the last command position.
 */
CY_Window_TitleCommand.initCommandPosition = function () {
    this._lastCommandSymbol = null;
};

//-----------------------------------------------------------------------------
// Mixin Window_Command methods for command list functionality
//-----------------------------------------------------------------------------

/**
 * Clear the command list.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.clearCommandList = Window_Command.prototype.clearCommandList;

/**
 * Add a command to the list.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.addCommand = Window_Command.prototype.addCommand;

/**
 * Get the name of a command at the specified index.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.commandName = Window_Command.prototype.commandName;

/**
 * Get the symbol of a command at the specified index.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.commandSymbol = Window_Command.prototype.commandSymbol;

/**
 * Check if a command at the specified index is enabled.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.isCommandEnabled = Window_Command.prototype.isCommandEnabled;

/**
 * Get the current command data.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.currentData = Window_Command.prototype.currentData;

/**
 * Check if the current item is enabled.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.isCurrentItemEnabled = Window_Command.prototype.isCurrentItemEnabled;

/**
 * Get the current command symbol.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.currentSymbol = Window_Command.prototype.currentSymbol;

/**
 * Get the current command extension data.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.currentExt = Window_Command.prototype.currentExt;

/**
 * Find the index of a command by symbol.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.findSymbol = Window_Command.prototype.findSymbol;

/**
 * Select a command by symbol.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.selectSymbol = Window_Command.prototype.selectSymbol;

/**
 * Find the index of a command by extension data.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.findExt = Window_Command.prototype.findExt;

/**
 * Select a command by extension data.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.selectExt = Window_Command.prototype.selectExt;

/**
 * Get the text alignment for items.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.itemTextAlign = Window_Command.prototype.itemTextAlign;

/**
 * Check if OK input is enabled.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.isOkEnabled = Window_Command.prototype.isOkEnabled;

/**
 * Call the OK handler based on current command symbol.
 * Mixin from Window_Command.
 */
CY_Window_TitleCommand.prototype.callOkHandler = Window_Command.prototype.callOkHandler;

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

/**
 * Initialize the Cyberpunk-styled title command window.
 * Requirement 4.2: Creates command list with all required commands
 */
CY_Window_TitleCommand.prototype.initialize = function () {
    // Build command list first (needed for sizing)
    this.clearCommandList();
    this.makeCommandList();

    // Calculate dimensions
    var width = this.windowWidth();
    var height = this.windowHeight();

    // Initialize parent with calculated dimensions
    CY_Window_Selectable.prototype.initialize.call(this, 0, 0, width, height);

    // Refresh contents and select first item
    this.refresh();
    this.select(0);
    this.activate();

    // Position window on left side
    this.updatePlacement();

    // Select last used command if available
    this.selectLast();
};

//-----------------------------------------------------------------------------
// Window Dimensions
//-----------------------------------------------------------------------------

/**
 * Get the window width.
 * @returns {number} Window width in pixels
 */
CY_Window_TitleCommand.prototype.windowWidth = function () {
    return 280;
};

/**
 * Get the window height based on number of commands.
 * @returns {number} Window height in pixels
 */
CY_Window_TitleCommand.prototype.windowHeight = function () {
    return this.fittingHeight(this.numVisibleRows());
};

/**
 * Get the number of visible rows.
 * @returns {number} Number of visible rows
 */
CY_Window_TitleCommand.prototype.numVisibleRows = function () {
    return Math.ceil(this.maxItems() / this.maxCols());
};

/**
 * Get the maximum number of items.
 * @returns {number} Number of commands in the list
 */
CY_Window_TitleCommand.prototype.maxItems = function () {
    return this._list ? this._list.length : 0;
};

/**
 * Get the height of each item row.
 * Smaller than default for more compact menu.
 * @returns {number} Item height in pixels
 */
CY_Window_TitleCommand.prototype.itemHeight = function () {
    return 32;
};

/**
 * Get the standard font size.
 * Smaller text for title menu.
 * @returns {number} Font size in pixels
 */
CY_Window_TitleCommand.prototype.standardFontSize = function () {
    return 22;
};

/**
 * Get the standard padding.
 * More padding for cleaner look.
 * @returns {number} Padding in pixels
 */
CY_Window_TitleCommand.prototype.standardPadding = function () {
    return 12;
};

/**
 * Get the text padding.
 * @returns {number} Text padding in pixels
 */
CY_Window_TitleCommand.prototype.textPadding = function () {
    return 8;
};

//-----------------------------------------------------------------------------
// Positioning
//-----------------------------------------------------------------------------

/**
 * Update window placement to left side of screen.
 * Requirement 4.1: Position window on left side (x=80, y=center)
 */
CY_Window_TitleCommand.prototype.updatePlacement = function () {
    this.x = 80;
    this.y = Math.floor(Graphics.boxHeight / 2);
};

//-----------------------------------------------------------------------------
// Command List
//-----------------------------------------------------------------------------

/**
 * Create the command list.
 * Requirement 4.2: Continue, New Game, Load Game, Settings, Credits
 * Requirement 4.6: Continue only shown when save data exists
 */
CY_Window_TitleCommand.prototype.makeCommandList = function () {
    // Only add Continue if save data exists
    if (this.isContinueEnabled()) {
        this.addCommand('CONTINUE', 'continue', true);
    }
    this.addCommand('NEW GAME', 'newGame', true);
    this.addCommand('LOAD GAME', 'loadGame', true);
    this.addCommand('SETTINGS', 'options', true);
    this.addCommand('BATTLE TEST', 'battleTest', true);
    this.addCommand('PHASER', 'phaser', true);
    this.addCommand('TEAM PICK', 'charPick', true);
    this.addCommand('SPINE', 'spine', true);
    this.addCommand('LOBBY', 'lobby', true);
};

/**
 * Check if Continue command should be enabled.
 * Requirement 4.6: Continue disabled when no save data exists
 * @returns {boolean} True if any save file exists
 */
CY_Window_TitleCommand.prototype.isContinueEnabled = function () {
    return DataManager.isAnySavefileExists();
};

//-----------------------------------------------------------------------------
// Drawing
//-----------------------------------------------------------------------------

/**
 * Draw a command item with Cyberpunk styling.
 * Requirement 4.1: Flat buttons without borders
 * Requirement 4.3: Cyan highlight for selected items
 * Requirement 4.4: Light red text color for unselected items
 * @param {number} index - Index of the item to draw
 */
CY_Window_TitleCommand.prototype.drawItem = function (index) {
    var rect = this.itemRectForText(index);
    var isSelected = (index === this.index());
    var isEnabled = this.isCommandEnabled(index);

    // Determine text color based on state
    // Requirement 4.3: Cyan for selected
    // Requirement 4.4: Light red for unselected, inactive for disabled
    if (!isEnabled) {
        this.changeTextColor(CY_System.Colors.inactiveText);
    } else if (isSelected) {
        this.changeTextColor(CY_System.Colors.cyan);
    } else {
        this.changeTextColor(CY_System.Colors.lightRed);
    }

    // Set paint opacity based on enabled state
    this.changePaintOpacity(isEnabled);

    // Draw command text (left-aligned, flat style without borders)
    this.drawText(this.commandName(index), rect.x, rect.y, rect.width, 'left');
};

/**
 * Refresh the window contents.
 * Rebuilds command list and redraws all items.
 */
CY_Window_TitleCommand.prototype.refresh = function () {
    this.clearCommandList();
    this.makeCommandList();
    this.createContents();
    CY_Window_Selectable.prototype.refresh.call(this);
};

//-----------------------------------------------------------------------------
// Background Override
//-----------------------------------------------------------------------------

/**
 * Override to use minimal/transparent background for title command.
 * Requirement 4.1: Flat buttons without borders
 */
CY_Window_TitleCommand.prototype.refreshCyBackground = function () {
    // Title command uses minimal/no background for flat button appearance
    if (this._cyBackSprite && this._cyBackSprite.bitmap) {
        this._cyBackSprite.bitmap.clear();
    }
};

//-----------------------------------------------------------------------------
// Selection Memory
//-----------------------------------------------------------------------------

/**
 * Process OK input and remember the selected command.
 */
CY_Window_TitleCommand.prototype.processOk = function () {
    CY_Window_TitleCommand._lastCommandSymbol = this.currentSymbol();
    CY_Window_Selectable.prototype.processOk.call(this);
};

/**
 * Select the last used command or default to Continue/first item.
 */
CY_Window_TitleCommand.prototype.selectLast = function () {
    if (CY_Window_TitleCommand._lastCommandSymbol) {
        this.selectSymbol(CY_Window_TitleCommand._lastCommandSymbol);
    } else if (this.isContinueEnabled()) {
        this.selectSymbol('continue');
    }
};


//-----------------------------------------------------------------------------

/*:
 * @plugindesc Battle HUD Visuals for CY_Scene_Battle
 */

function CY_Window_BattleHUD() {
    this.initialize.apply(this, arguments);
}

CY_Window_BattleHUD.prototype = Object.create(Window_Base.prototype);
CY_Window_BattleHUD.prototype.constructor = CY_Window_BattleHUD;

CY_Window_BattleHUD.prototype.initialize = function (x, y, width, height) {
    Window_Base.prototype.initialize.call(this, x, y, width, height);
    this.opacity = 0; // Transparent window background
    this.contentsOpacity = 255;
    this._tacticSelected = false; // State for Tactic Button

    // Load Assets if needed (or assume they are cached/available)
    // this._bgBitmap = ImageManager.loadSystem('BattleHUD_BG'); 

    this.refresh();
};

CY_Window_BattleHUD.prototype.setTacticSelected = function (selected) {
    if (this._tacticSelected !== selected) {
        this._tacticSelected = selected;
        this.refresh();
    }
};

CY_Window_BattleHUD.prototype.standardPadding = function () {
    return 0;
};

CY_Window_BattleHUD.prototype.update = function () {
    Window_Base.prototype.update.call(this);
    // Add updates if we need animated parts (e.g. rotating cursor)
};

CY_Window_BattleHUD.prototype.refresh = function () {
    this.contents.clear();
    this.drawBackground();
    this.drawTimeline();
    this.drawAssistsButton();
    this.drawCommandPlaceholders();
};

CY_Window_BattleHUD.prototype.drawBackground = function () {
    // Fill bottom area if users wants a background
    // this.contents.fillRect(0, 0, this.contentsWidth(), this.contentsHeight(), 'rgba(0, 0, 0, 0.5)');
};

CY_Window_BattleHUD.prototype.drawTimeline = function () {
    // "Bottom Center ... just draw a red line to show it's here"
    const w = this.contentsWidth();
    const h = this.contentsHeight();

    // Approx area: Center 50%?
    const startX = w * 0.2;
    const endX = w * 0.7;
    const y = h * 0.8; // Near bottom

    this.contents.fillRect(startX, y, endX - startX, 2, '#ff0000');
    this.contents.drawText("Timeline Placeholder", startX, y - 30, endX - startX, 30, 'center');
};

CY_Window_BattleHUD.prototype.drawAssistsButton = function () {
    // "Far bottom left there's this circle button"
    const radius = 48;
    const x = 64;
    const y = this.contentsHeight() - 64;

    const color = this._tacticSelected ? '#ffff00' : '#ffffff'; // Yellow if selected, White if not
    const textColor = this._tacticSelected ? '#000000' : '#ffffff';

    this.contents.drawCircle(x, y, radius, color);

    // Draw Text with outline or different color for visibility
    // If selected (Yellow bg), use Black text. If unselected (White bg), logic implies black text but code used white. 
    // Wait, original code was white circle with white text? That would be invisible.
    // Original: drawCircle('#ffffff'), drawText default (white).
    // Let's make button semi-transparent or distinct.

    if (this._tacticSelected) {
        // Highlighted: Yellow Circle, Black Text
        this.contents.drawText("Tactic", x - radius, y - 18, radius * 2, 36, 'center');
    } else {
        // Normal: White Circle, Black Text? Or maybe Grey Circle?
        // Let's do Grey Circle for inactive.
        this.contents.drawCircle(x, y, radius, 'rgba(255, 255, 255, 0.5)');
        this.contents.drawText("Tactic", x - radius, y - 18, radius * 2, 36, 'center');
    }
};

CY_Window_BattleHUD.prototype.drawCommandPlaceholders = function () {
    // "Bottom Right... Grid 3 icons wide on two rows"
    // Draw gray placeholders
    const btnSz = 96; // Standard
    const padding = 8;
    const cols = 3;
    const rows = 2; // Supports up to 6 commands placeholder

    // We want to mirror logic of CY_Window_ActorCommand itemRect, but static.
    // Logic: Bottom-Right is Slot 0. 
    // Grid:
    // [3] [4] [5]
    // [2] [1] [0] 

    // Anchor: Bottom Right of HUD
    const startX = this.contentsWidth() - padding;
    const startY = this.contentsHeight() - padding;

    // Commands usually are: Attack(0), Skill(1), Guard(2), Item(3)
    // 0: Bottom-Right
    // 1: Center-Right
    // 2: Left-Right (Bottom Row Left)
    // 3: Top-Right (Above 0?) "When over 3 you move to the above range"

    // Let's iterate 0 to 5
    for (let i = 0; i < 5; i++) {
        const col = i % cols; // 0, 1, 2
        const row = Math.floor(i / cols); // 0, 1

        // Coords relative to Bottom Right Corner
        // i=0 (col=0, row=0) -> x = right - (0+1)*sz, y = bottom - (0+1)*sz
        // Wait, "first in order is attack... bottom right".
        // So Slot 0 is at (Cols-1, Rows-1)? Or is it filled backwards?

        // "bottom right (first in order... is attack)" -> Slot 0
        // "second one is program" -> Left of 0?
        // "over 3 move to above range"

        // So:
        // Slot 0: col=0 (relative to right), row=0 (relative to bottom)
        // Slot 1: col=1, row=0
        // Slot 2: col=2, row=0 (End of bottom row)
        // Slot 3: col=0, row=1

        const xOffset = (col + 1) * (btnSz + padding);
        const yOffset = (row + 1) * (btnSz + padding);

        const x = this.contentsWidth() - xOffset;
        const y = this.contentsHeight() - yOffset;

        // Draw Placeholder Box
        this.contents.fillRect(x, y, btnSz, btnSz, 'rgba(100, 100, 100, 0.5)');
        this.contents.drawText("" + i, x, y, btnSz, btnSz, 'center');
    }
};

// Start of Helper for drawing Circle
if (!Bitmap.prototype.drawCircle) {
    Bitmap.prototype.drawCircle = function (x, y, radius, color) {
        const context = this._context;
        context.save();
        context.fillStyle = color;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2, false);
        context.fill();
        context.restore();
        this._setDirty();
    };
}


//-----------------------------------------------------------------------------

/*:
 * @plugindesc Custom Actor Command Window for CY_Scene_Battle
 */

function CY_Window_ActorCommand() {
    this.initialize.apply(this, arguments);
}

CY_Window_ActorCommand.prototype = Object.create(Window_ActorCommand.prototype);
CY_Window_ActorCommand.prototype.constructor = CY_Window_ActorCommand;

CY_Window_ActorCommand.prototype.initialize = function () {
    Window_ActorCommand.prototype.initialize.call(this);
    this._atkIcons = ImageManager.loadBitmap("img/ui/battle/", "atkIcons");

    // Position at Bottom Right
    this.updatePlacement();

    this.opacity = 0; // Transparent
    this.contentsOpacity = 255;
    this.openness = 0;
};

CY_Window_ActorCommand.prototype.updatePlacement = function () {
    this.width = this.windowWidth();
    this.height = this.windowHeight();
    const padding = 8;
    this.x = Graphics.boxWidth - this.width - padding;
    this.y = Graphics.boxHeight - this.height - padding;
};

CY_Window_ActorCommand.prototype.standardPadding = function () {
    return 0;
};

CY_Window_ActorCommand.prototype.maxCols = function () {
    return 3;
};

CY_Window_ActorCommand.prototype.numVisibleRows = function () {
    return 2;
};

// Fixed size to match a 96x96 icon + padding
CY_Window_ActorCommand.prototype.windowWidth = function () {
    const btnSz = (CY_System._UI && CY_System._UI.ATK_BTN_SZ) || 96;
    const padding = 8;
    return (btnSz + padding) * this.maxCols();
};

CY_Window_ActorCommand.prototype.windowHeight = function () {
    const btnSz = (CY_System._UI && CY_System._UI.ATK_BTN_SZ) || 96;
    const padding = 8;
    return (btnSz + padding) * this.numVisibleRows();
};

CY_Window_ActorCommand.prototype.itemWidth = function () {
    return (CY_System._UI && CY_System._UI.ATK_BTN_SZ) || 96;
};

CY_Window_ActorCommand.prototype.itemHeight = function () {
    return (CY_System._UI && CY_System._UI.ATK_BTN_SZ) || 96;
};

CY_Window_ActorCommand.prototype.makeCommandList = function () {
    if (this._actor) {
        this.addAttackCommand();
        this.addSkillCommands();
        this.addGuardCommand();
        this.addItemCommand();
        this.addCommand("Tactic", 'tactic', true); // Custom Assist Command
    }
};

// Custom Grid Mapping
// 0: Attack -> Bottom Right (Col 2, Row 1)
// 1: Skill -> Bottom Mid (Col 1, Row 1)
// 2: Guard -> Bottom Left (Col 0, Row 1)
// 3: Item -> Top Right (Col 2, Row 0)
CY_Window_ActorCommand.prototype.gridMapping = function (index) {
    const colMap = [2, 1, 0, 2, 1, 0];
    const rowMap = [1, 1, 1, 0, 0, 0];

    return {
        col: colMap[index] || 0,
        row: rowMap[index] || 0
    };
};

CY_Window_ActorCommand.prototype.itemRect = function (index) {
    const itemWidth = this.itemWidth();
    const itemHeight = this.itemHeight();
    const padding = 8;

    // Safety check: ensure list exists and index is valid
    let symbol = null;
    if (this._list && index >= 0 && index < this._list.length) {
        symbol = this.commandSymbol(index);
    }

    if (symbol === 'tactic') {
        // Position at Bottom Left (HUD Tactic Button Location)
        // HUD draws circle at x=64. Button Area approx centered there.
        // x = 64 - (itemWidth/2) = 64 - 48 = 16
        const assistX = 16;
        const assistY = this.height - itemHeight - padding;
        return new Rectangle(assistX, assistY, itemWidth, itemHeight);
    }

    const grid = this.gridMapping(index);
    const col = grid.col;
    const row = grid.row;

    // Grid Width calculation
    const gridCols = this.maxCols();
    const totalGridWidth = gridCols * (itemWidth + padding);

    // Align to Right
    const startX = this.width - totalGridWidth;

    // Calculate x,y based on Col/Row relative to Grid Start
    const x = startX + col * (itemWidth + padding);
    const y = row * (itemHeight + padding);

    return new Rectangle(x, y, itemWidth, itemHeight);
};

CY_Window_ActorCommand.prototype.drawItem = function (index) {
    const rect = this.itemRect(index);
    this.resetTextColor();
    this.changePaintOpacity(this.isCommandEnabled(index));

    const symbol = this.commandSymbol(index);

    if (symbol === 'tactic') {
        return;
    }

    const pw = (CY_System._UI && CY_System._UI.ATK_BTN_SZ) || 96;
    const ph = (CY_System._UI && CY_System._UI.ATK_BTN_SZ) || 96;

    let idx = this.iconIndexForSymbol(symbol);
    const sheetCols = 5;
    const ax = 0 + pw * (idx % sheetCols);
    const ay = 0 + ph * ((idx / sheetCols) | 0);

    if (this._atkIcons) {
        this.contents.blt(this._atkIcons, ax, ay, pw, ph, rect.x, rect.y);
    }
};

CY_Window_ActorCommand.prototype.iconIndexForSymbol = function (symbol) {
    switch (symbol) {
        case "attack": return 0;
        case "skill": return 1;
        case "guard": return 2;
        case "item": return 3;
        case "assist": return 4;
        case "cancel": return 5;
        case "tactic": return 6;
    }
    return 0;
};

CY_Window_ActorCommand.prototype.select = function (index) {
    Window_ActorCommand.prototype.select.call(this, index);

    // Update BattleHUD Tactic State
    if (SceneManager._scene instanceof CY_Scene_Battle && SceneManager._scene._battleHUDWindow) {
        // Safe check for symbol existence
        let symbol = null;
        if (this._list && index >= 0 && index < this._list.length) {
            symbol = this.commandSymbol(index);
        }
        SceneManager._scene._battleHUDWindow.setTacticSelected(symbol === 'tactic');
    }
};

CY_Window_ActorCommand.prototype.updateCursor = function () {
    const index = this.index();
    let symbol = null;
    if (this._list && index >= 0 && index < this._list.length) {
        symbol = this.commandSymbol(index);
    }

    if (symbol === 'tactic') {
        this.setCursorRect(0, 0, 0, 0); // Hide default cursor
        return;
    }
    Window_ActorCommand.prototype.updateCursor.call(this);
};

// Override Cursor Movement to match reversed layout
// Hardcoded map for safety with current layout
CY_Window_ActorCommand.prototype.cursorRight = function (wrap) {
    const index = this.index();
    const max = this.maxItems();

    // 0: Attack, 1: Skill, 2: Guard, 3: Item, 4: Assist
    const map = {
        0: 6, // Attack -> Tactic
        1: 0, // Skill -> Attack
        2: 1, // Guard -> Skill
        3: 2, // Item -> Assist
        4: 3,  // Assist -> Tactic
        6: 0  // Tactic -> Attack
    };

    // Fallback logic if dynamic
    let next = map[index];
    if (next === undefined || next >= max) {
        next = (index - 1 + max) % max;
    }
    this.select(next);
};

CY_Window_ActorCommand.prototype.cursorLeft = function (wrap) {
    const index = this.index();
    const max = this.maxItems();

    const map = {
        0: 1, // Attack -> Skill
        1: 2, // Skill -> Guard
        2: 3, // Guard -> Assist
        3: 4, // Item -> Assist
        4: 6,  // Assist -> Attack
        6: 0  // Tactic -> Guard
    };

    let next = map[index];
    if (next === undefined || next >= max) {
        next = (index + 1) % max;
    }
    this.select(next);
};

CY_Window_ActorCommand.prototype.cursorUp = function (wrap) {
    const index = this.index();
    // 0(Atk) -> 3(Item)
    if (index === 0) {
        this.select(3);
    } else if (index === 3) {
        this.select(0);
    }
    // Others stay or go to Item?
    // Skill(1) -> Item(3)
    else if (index === 1) {
        this.select(3);
    }
    // Guard(2) -> Item(3)
    else if (index === 2) {
        this.select(3);
    }
    // Assist(4) -> Item(3)
    else if (index === 4) {
        this.select(3);
    }

    // Tactic(6) -> Item(3)
    else if (index === 6) {
        this.select(3);
    }
};

CY_Window_ActorCommand.prototype.cursorDown = function (wrap) {
    // Visual Down -> Row 1 (Bottom) -> Index - 3
    var index = this.index();
    var max = this.maxItems();
    var next = index - 3;
    if (next >= 0) {
        this.select(next);
    } else {
        // If we can't go Down, wrap to Top if it exists.
        if (index + 3 < max) {
            this.select(index + 3);
        }
    }
};

CY_Window_ActorCommand.prototype.isTouchedInsideFrame = function () {
    // 1. Standard Frame Check
    var x = this.canvasToLocalX(TouchInput.x);
    var y = this.canvasToLocalY(TouchInput.y);
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) {
        return true;
    }

    // 2. Extracurricular Activity (Tactic Button Left)
    // Tactic Button Area (Global Coords on Screen)
    // HUD Center: 64, BoxHeight - 64. Radius 48.
    const globalX = TouchInput.x;
    const globalY = TouchInput.y;
    const h = Graphics.boxHeight;

    if (globalX >= 16 && globalX <= 112 && globalY >= h - 112 && globalY <= h - 16) {
        return true;
    }

    return false;
};

CY_Window_ActorCommand.prototype.hitTest = function (x, y) {
    // 1. Tactic Button (Global check via Local conversion)
    // x, y are Local.
    const globalX = x + this.x;
    const globalY = y + this.y;
    const h = Graphics.boxHeight;

    if (globalX >= 16 && globalX <= 112 && globalY >= h - 112 && globalY <= h - 16) {
        // Find tactic index
        let tacticIndex = -1;
        if (this._list) {
            for (let i = 0; i < this._list.length; i++) {
                if (this._list[i].symbol === 'tactic') {
                    tacticIndex = i;
                    break;
                }
            }
        }
        if (tacticIndex >= 0) return tacticIndex;
    }

    // 2. Standard Grid
    return Window_Selectable.prototype.hitTest.call(this, x, y);
};



//-----------------------------------------------------------------------------

/*:
 * @plugindesc Assist Command Window for CY_Scene_Battle
 */

function CY_Window_AssistCommands() {
    this.initialize.apply(this, arguments);
}

CY_Window_AssistCommands.prototype = Object.create(Window_Command.prototype);
CY_Window_AssistCommands.prototype.constructor = CY_Window_AssistCommands;

CY_Window_AssistCommands.prototype.initialize = function () {
    Window_Command.prototype.initialize.call(this, 0, 0);
    this.updatePlacement();
    this.openness = 0;
    this.opacity = 0; // Transparent
    this.contentsOpacity = 255;
    this._canClose = true; // Flag to allow closing via "center" button
    this.deactivate();
    this.hide();
};

CY_Window_AssistCommands.prototype.show = function () {
    this.select(0);
    // this.showHelpWindow();
    Window_Command.prototype.show.call(this);
};

CY_Window_AssistCommands.prototype.hide = function () {
    // this.hideHelpWindow();
    Window_Command.prototype.hide.call(this);
};

CY_Window_AssistCommands.prototype.updatePlacement = function () {
    // Covers the bottom left area
    const w = this.windowWidth();
    const h = this.windowHeight();
    this.width = w;
    this.height = h;
    this.x = 0;
    this.y = Graphics.boxHeight - h;
};

CY_Window_AssistCommands.prototype.makeCommandList = function () {
    // Command 0: Close/Cancel (Center)
    this.addCommand("Close", 'cancel');
    // Command 1, 2, 3: Assists
    this.addCommand("Assist 1", 'assist1');
    this.addCommand("Assist 2", 'assist2');
    this.addCommand("Assist 3", 'assist3');
};

CY_Window_AssistCommands.prototype.cursorRight = function (wrap) {
    const index = this.index();
    const max = this.maxItems();
    if (index < max - 1) {
        this.select(index + 1);
    } else if (wrap) {
        this.select(0);
    }
};

CY_Window_AssistCommands.prototype.cursorLeft = function (wrap) {
    const index = this.index();
    if (index > 0) {
        this.select(index - 1);
    } else if (wrap) {
        this.select(this.maxItems() - 1);
    }
};

CY_Window_AssistCommands.prototype.itemRect = function (index) {
    // Custom positioning for "Pie" layout
    // Center is roughly at bottom-left relative to THIS window.
    // Window is 400x400. Bottom-Left is (0, 400).
    // Actually, margins/padding.
    // Let's assume the "Center" button is at (64, 336) approx (matching HUD circle).

    // Center Button (Cancel)
    const cw = 96;
    const ch = 96;
    const centerX = 0;
    const centerY = this.contentsHeight() - ch;

    if (index === 0) {
        return new Rectangle(centerX, centerY, cw, ch);
    }

    // Assists fan out in an arc from Top-Left (?)
    // 1: Above
    // 2: Diagonal
    // 3: Right

    const radius = 110;
    const startAngle = -Math.PI / 2; // Up
    // We want 3 items spanning 90 degrees? Or 180/3? 
    // User said "toggling that 180°/3". So 60 degree slices?

    // Let's place them simply for now.
    // 1 (Up)
    if (index === 1) {
        return new Rectangle(centerX, centerY - radius, cw, ch);
    }
    // 2 (Diagonal Up-Right)
    if (index === 2) {
        return new Rectangle(centerX + radius * 0.7, centerY - radius * 0.7, cw, ch);
    }
    // 3 (Right)
    if (index === 3) {
        return new Rectangle(centerX + radius, centerY, cw, ch);
    }

    return new Rectangle(0, 0, 0, 0);
};

CY_Window_AssistCommands.prototype.drawItem = function (index) {
    const rect = this.itemRect(index);
    this.resetTextColor();
    this.changePaintOpacity(this.isCommandEnabled(index));

    // Draw Placeholder Graphics
    // Center: Circle
    // Others: Pie Slices (approximated as boxes/circles for now)

    const color = (index === 0) ? '#ff5555' : '#55ff55';
    const text = this.commandName(index);

    // Background placeholder
    this.contents.fillRect(rect.x, rect.y, rect.width, rect.height, 'rgba(0,0,0,0.5)');

    // Border
    // this.contents.strokeRect(rect.x, rect.y, rect.width, rect.height, color);

    this.drawText(text, rect.x, rect.y, rect.width, 'center');
};

CY_Window_AssistCommands.prototype.windowWidth = function () {
    return 250;
};

CY_Window_AssistCommands.prototype.windowHeight = function () {
    return 250;
};


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Scene_MenuBase.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Menu Base Scene
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Scene_MenuBase - Base class for Cyberpunk-styled menu scenes.
 * Provides common functionality:
 * - Full screen gradient background (dark red to black)
 * - CRT lens distortion shader with ghosting
 * - Edge noise glitch effects
 * - Lens padding compensation
 *
 * This plugin requires CY_System.js to be loaded first.
 */

//-----------------------------------------------------------------------------
// CY_Scene_MenuBase
//
// Base class for Cyberpunk-styled menu scenes.
//-----------------------------------------------------------------------------

function CY_Scene_MenuBase() {
    this.initialize.apply(this, arguments);
}

CY_Scene_MenuBase.prototype = Object.create(Scene_MenuBase.prototype);
CY_Scene_MenuBase.prototype.constructor = CY_Scene_MenuBase;

//-----------------------------------------------------------------------------
// Constants
//-----------------------------------------------------------------------------

CY_Scene_MenuBase.LENS_PADDING = 0; // Padding to compensate for CRT lens distortion
CY_Scene_MenuBase.TOP_BAR_HEIGHT = 48;
CY_Scene_MenuBase.ACTION_BAR_HEIGHT = 48;

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

CY_Scene_MenuBase.prototype.initialize = function () {
    Scene_MenuBase.prototype.initialize.call(this);
};

//-----------------------------------------------------------------------------
// Scene Lifecycle
//-----------------------------------------------------------------------------

CY_Scene_MenuBase.prototype.create = function () {
    Scene_MenuBase.prototype.create.call(this);
    this.createGradientBackground();
};

CY_Scene_MenuBase.prototype.resize = function () {
    Scene_MenuBase.prototype.resize.call(this);

    // Refresh gradient background to new size
    if (this._backgroundSprite) {
        this.removeChild(this._backgroundSprite);
        this.createBackground();
        // Ensure it's at the bottom
        this.setChildIndex(this._backgroundSprite, 0);
        this.createGradientBackground();
    }
};

CY_Scene_MenuBase.prototype.start = function () {
    Scene_MenuBase.prototype.start.call(this);
    // this.applyCRTFilter();
};

CY_Scene_MenuBase.prototype.update = function () {
    Scene_MenuBase.prototype.update.call(this);
    // this.updateCRTFilter();
};

//-----------------------------------------------------------------------------
// Background - Full Screen Gradient
//-----------------------------------------------------------------------------

/**
 * Override createBackground to use custom gradient.
 */
CY_Scene_MenuBase.prototype.createBackground = function () {
    this._backgroundSprite = new Sprite();
    this._backgroundSprite.bitmap = new Bitmap(Graphics.width, Graphics.height);
    this.addChild(this._backgroundSprite);
};

/**
 * Create the gradient background.
 * Top: #39141B, Center: #06060E, Bottom: #08090E
 */
CY_Scene_MenuBase.prototype.createGradientBackground = function () {
    if (!this._backgroundSprite) return;

    var bmp = this._backgroundSprite.bitmap;
    var ctx = bmp._context;
    var w = Graphics.width;
    var h = Graphics.height;

    // Create vertical gradient
    var gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#39141B');    // Top - dark red
    gradient.addColorStop(0.5, '#06060E');  // Center - very dark
    gradient.addColorStop(1, '#08090E');    // Bottom - near black

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    bmp._baseTexture.update();
};

//-----------------------------------------------------------------------------
// Screen Offset Helpers
//-----------------------------------------------------------------------------

/**
 * Calculate the offset needed to go from boxWidth/boxHeight to full screen.
 */
CY_Scene_MenuBase.prototype.getScreenOffsets = function () {
    return {
        x: 0, // -Math.floor((Graphics.width - Graphics.boxWidth) / 2),
        y: 0, // -Math.floor((Graphics.height - Graphics.boxHeight) / 2),
        fullWidth: Graphics.width,
        fullHeight: Graphics.height
    };
};

/**
 * Get the lens padding value.
 */
CY_Scene_MenuBase.prototype.getLensPadding = function () {
    return CY_Scene_MenuBase.LENS_PADDING;
};

/**
 * Make a window fully transparent (no background).
 */
CY_Scene_MenuBase.prototype.makeWindowTransparent = function (window) {
    window.opacity = 0;
    if (window._cyBackSprite) {
        window._cyBackSprite.bitmap.clear();
        window._cyBackSprite.visible = false;
    }
};

//-----------------------------------------------------------------------------
// CRT Lens Distortion Shader
//-----------------------------------------------------------------------------

/**
 * Apply CRT lens distortion filter to the entire scene.
 */
CY_Scene_MenuBase.prototype.applyCRTFilter = function () {
    if (!PIXI.Filter) return;

    // 1. Explicit Vertex Shader (Required for PIXI 4 stability)
    var crtVertexShader = `
        attribute vec2 aVertexPosition;
        attribute vec2 aTextureCoord;
        uniform mat3 projectionMatrix;
        varying vec2 vTextureCoord;
        void main(void) {
            gl_Position = vec4((projectionMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
            vTextureCoord = aTextureCoord;
        }
    `;

    // 2. Fragment Shader (Tweaked for PIXI 4)
    var crtFragmentShader = `
        precision mediump float;
        
        varying vec2 vTextureCoord;
        uniform sampler2D uSampler;
        uniform float uTime;
        uniform float uDistortion;
        uniform float uGhostOffset;
        uniform float uGhostOpacity;
        uniform float uEdgeNoiseWidth;
        
        float rand(vec2 co) {
            return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
        }
        
        vec2 pincushionDistortion(vec2 coord, float amt) {
            vec2 cc = coord - 0.5;
            float dist = dot(cc, cc);
            return coord + cc * dist * (-amt);
        }
        
        void main(void) {
            vec2 uv = pincushionDistortion(vTextureCoord, uDistortion);
            
            // FIX: Return Transparent instead of Solid Black if out of bounds
            if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
                gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0); 
                return;
            }
            
            vec4 color = texture2D(uSampler, uv);
            
            // Ghosting
            vec2 ghostUV = pincushionDistortion(vTextureCoord + vec2(uGhostOffset, uGhostOffset * 0.6), uDistortion);
            if (ghostUV.x >= 0.0 && ghostUV.x <= 1.0 && ghostUV.y >= 0.0 && ghostUV.y <= 1.0) {
                vec4 ghost = texture2D(uSampler, ghostUV);
                color.rgb = color.rgb - ghost.rgb * uGhostOpacity;
            }
            
            // Edge Noise / Glitch
            float edgeWidth = uEdgeNoiseWidth;
            float leftEdge = smoothstep(0.0, edgeWidth, vTextureCoord.x);
            float rightEdge = smoothstep(0.0, edgeWidth, 1.0 - vTextureCoord.x);
            
            float blockY = floor(vTextureCoord.y * 180.0);
            float blockTime = floor(uTime * 8.0);
            
            if (vTextureCoord.x < edgeWidth) {
                float noiseVal = rand(vec2(blockY * 0.1, blockTime + 1.0));
                float glitchChance = rand(vec2(blockY, blockTime * 0.5));
                if (glitchChance > 0.985) {
                    float intensity = noiseVal * 0.4 * (1.0 - leftEdge);
                    color.rgb += vec3(intensity * 0.3, intensity * 0.8, intensity * 0.9);
                } else if (glitchChance > 0.85) {
                    color.rgb *= leftEdge + 0.1;
                }
            }
            
            if (vTextureCoord.x > 1.0 - edgeWidth) {
                float noiseVal = rand(vec2(blockY * 0.1 + 100.0, blockTime + 2.0));
                float glitchChance = rand(vec2(blockY + 50.0, blockTime * 0.5 + 1.0));
                if (glitchChance > 0.985) {
                    float intensity = noiseVal * 0.4 * (1.0 - rightEdge);
                    color.rgb += vec3(intensity * 0.2, intensity * 0.7, intensity * 0.8);
                } else if (glitchChance > 0.85) {
                    color.rgb *= rightEdge + 0.1;
                }
            }
            
            // Scanlines
            float scanline = sin(uv.y * 600.0) * 0.5 + 0.5;
            scanline = pow(scanline, 3.0) * 0.015;
            color.rgb -= scanline;
            
            // Vignette
            float vignette = 1.0 - dot(vTextureCoord - 0.5, vTextureCoord - 0.5) * 0.3;
            color.rgb *= vignette;
            
            gl_FragColor = color;
        }
    `;

    try {
        // Pass Vertex shader (1st arg) instead of null
        this._crtFilter = new PIXI.Filter(crtVertexShader, crtFragmentShader, {
            uTime: 0.0,
            uDistortion: 0.16,
            uGhostOffset: 0.002,
            uGhostOpacity: 0.12,
            uEdgeNoiseWidth: 0.025
        });

        // MV Configuration check
        // Check global ConfigManager or fallback to true
        var crtEnabled = (typeof ConfigManager.crtShader !== 'undefined') ? ConfigManager.crtShader : true;

        if (crtEnabled) {
            this.filters = [this._crtFilter];
        }
        this._crtTime = 0;
    } catch (e) {
        console.warn('CRT filter error:', e);
        this.filters = null;
    }
};

/**
 * Update CRT shader.
 */
CY_Scene_MenuBase.prototype.updateCRTFilter = function () {

    var crtEnabled = ConfigManager.crtShader !== false;

    if (this._crtFilter) {
        if (crtEnabled && !this.filters) {
            this.filters = [this._crtFilter];
        } else if (!crtEnabled && this.filters) {
            this.filters = null;
        }

        if (crtEnabled && this._crtFilter.uniforms) {
            this._crtTime += 0.016;
            this._crtFilter.uniforms.uTime = this._crtTime;
        }
    }
};


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Scene_Title.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Title Scene
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Scene_Title - Cyberpunk 2077-styled title screen scene.
 * Extends Scene_Base with custom background, logo, and command window.
 *
 * Features:
 * - Background images (title1/title2) centered on screen
 * - Game logo/title positioned on left side with yellow text
 * - CY_Window_TitleCommand for menu navigation
 * - Title BGM playback
 *
 * This plugin requires:
 * - CY_System.js
 * - CY_Window_Base.js
 * - CY_Window_Selectable.js
 * - CY_Window_TitleCommand.js
 *
 * Requirements fulfilled:
 * - 3.1: Extends Scene_Base
 * - 3.2: Game logo/title on left side of screen
 * - 3.3: Command menu below logo on left side
 * - 3.4: Plays title BGM on scene start
 * - 3.5: Supports background images (title1 and title2)
 */

//-----------------------------------------------------------------------------
// CY_Scene_Title
//
// The Cyberpunk-styled title scene.
//-----------------------------------------------------------------------------

function CY_Scene_Title() {
    this.initialize.apply(this, arguments);
}

CY_Scene_Title.prototype = Object.create(Scene_Base.prototype);
CY_Scene_Title.prototype.constructor = CY_Scene_Title;

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

/**
 * Initialize the Cyberpunk title scene.
 * Requirement 3.1: Extends Scene_Base
 */
CY_Scene_Title.prototype.initialize = function () {
    Scene_Base.prototype.initialize.call(this);
};

//-----------------------------------------------------------------------------
// Scene Creation
//-----------------------------------------------------------------------------

/**
 * Create all scene elements.
 * Creates background, logo, and command window in order.
 */
CY_Scene_Title.prototype.create = function () {
    Scene_Base.prototype.create.call(this);
    this.createBackground();
    this.createSideStripe();
    this.createSpineDisplay();
    this.createLogo();
    this.createCommandWindow();
};

/**
 * Start the scene.
 * Clears scene stack, plays music, and fades in.
 * Requirement 3.4: Plays title BGM on scene start
 */
CY_Scene_Title.prototype.start = function () {
    Scene_Base.prototype.start.call(this);
    SceneManager.clearStack();
    // Background sprites are centered and scaled in createBackground/update
    this.playTitleMusic();
    this.startFadeIn(this.fadeSpeed(), false);
};

/**
 * Update the scene each frame.
 * Opens command window when not busy and updates CRT effects.
 */
CY_Scene_Title.prototype.update = function () {
    if (!this.isBusy()) {
        this._commandWindow.open();
    }

    // Update background scaling
    if (this._backSprite && this._backSprite.bitmap && this._backSprite.bitmap.isReady()) {
        this._backSprite.visible = true;
        if (this._gradientFallback) this._gradientFallback.visible = false;

        // Update scale to fill screen
        var scaleX = Graphics.width / this._backSprite.bitmap.width;
        var scaleY = Graphics.height / this._backSprite.bitmap.height;
        var scale = Math.max(scaleX, scaleY); // Cover
        this._backSprite.scale.set(scale, scale);
    } else {
        if (this._backSprite) this._backSprite.visible = false;
        if (this._gradientFallback) this._gradientFallback.visible = true;
    }

    // Update CRT shader animation
    this.updateCRTFilter();

    if (this._titleSpine) {
        this._titleSpine.update(0.016);
    }

    Scene_Base.prototype.update.call(this);
};

/**
 * Check if the scene is busy (transitioning).
 * @returns {boolean} True if command window is closing or scene is busy
 */
CY_Scene_Title.prototype.isBusy = function () {
    return this._commandWindow.isClosing() || Scene_Base.prototype.isBusy.call(this);
};

/**
 * Terminate the scene.
 * Takes a snapshot for background use in other scenes.
 */
CY_Scene_Title.prototype.terminate = function () {
    Scene_Base.prototype.terminate.call(this);
    SceneManager.snapForBackground();
};

/**
 * Handle scene resize events.
 */
CY_Scene_Title.prototype.resize = function () {
    Scene_Base.prototype.resize.call(this);

    // 1. Update Background Position
    if (this._backSprite) {
        this.centerSprite(this._backSprite);
    }

    // 2. Update Gradient Fallback
    if (this._gradientFallback) {
        this._gradientFallback.clear();
        this._gradientFallback.beginFill(0x0a0a0a);
        this._gradientFallback.drawRect(0, 0, Graphics.width, Graphics.height);
        this._gradientFallback.beginFill(0x842624, 0.2);
        this._gradientFallback.drawCircle(Graphics.width / 2, Graphics.height / 2, Graphics.width / 1.5);
        this._gradientFallback.endFill();
    }

    // 3. Refresh Side Stripe (Recreating it to handle new height)
    if (this._sideStripeContainer) {
        this.removeChild(this._sideStripeContainer);
        this.createSideStripe(); // This creates and adds a new container

        // Ensure it's behind the logo/command window but above background
        // The z-ordering relies on addition order. 
        // We might need to adjust child index to be correct.
        // Current creation order: BG -> SideStripe -> Spine -> Logo -> Command

        // Let's try to restore the correct index of the side stripe
        // But since we removed it, we just need to make sure it's not on top of everything.

        // A simple way to get z-ordering right is using specific layers or sorting.
        // Or we can just use setChildIndex.
        // Assuming _backSprite is at 0 (or 1 if gradient is 0).
        var index = 0;
        if (this._gradientFallback) index++;
        if (this._backSprite) index++;

        if (this.getChildIndex(this._sideStripeContainer) !== -1) {
            this.setChildIndex(this._sideStripeContainer, index);
        }
    }

    // 4. Update Logo Position
    if (this._logoSprite) {
        this._logoSprite.y = Math.floor(Graphics.boxHeight / 2) - 150;
    }

    // 5. Update Spine Position
    if (this._titleSpine) {
        this._titleSpine.x = Graphics.width - 500;
        this._titleSpine.y = Graphics.height - 50;
    }

    // 6. Update Command Window
    if (this._commandWindow) {
        // If it has a custom updatePlacement, call it.
        // Otherwise, standard Window_TitleCommand calls updatePlacement in initialize usually.
        // We can force a refresh if needed or just position it if we knew the logic (it's custom here).
        // Since we don't have CY_Window_TitleCommand source, we'll try updatePlacement if it exists.
        if (this._commandWindow.updatePlacement) {
            this._commandWindow.updatePlacement();
        } else {
            // Fallback logic if needed, e.g. recenter
            this._commandWindow.x = (Graphics.boxWidth - this._commandWindow.width) / 2;
            this._commandWindow.y = Graphics.boxHeight - this._commandWindow.height - 96;
            // But wait, the comment says "Command menu below logo on left side".
            // So it's likely fixed X.
        }
    }
};

//-----------------------------------------------------------------------------
// Background Creation
//-----------------------------------------------------------------------------

/**
 * Create background sprites using title1 and title2 images.
 * Requirement 3.5: Supports background images (title1 and title2)
 */
CY_Scene_Title.prototype.createBackground = function () {
    var bgName = $dataSystem && $dataSystem.title1Name || "Castle";
    var bitmap = ImageManager.loadTitle1(bgName);

    this._backSprite = new Sprite(bitmap);
    this._backSprite.anchor.x = 0.5;
    this._backSprite.anchor.y = 0.5;
    this._backSprite.x = Graphics.width / 2;
    this._backSprite.y = Graphics.height / 2;

    // Gradient Fallback Logic
    this._gradientFallback = new PIXI.Graphics();
    this._gradientFallback.beginFill(0x0a0a0a); // Dark bg
    this._gradientFallback.drawRect(0, 0, Graphics.width, Graphics.height);
    this._gradientFallback.beginFill(0x842624, 0.2); // Dark Red
    this._gradientFallback.drawCircle(Graphics.width / 2, Graphics.height / 2, Graphics.width / 1.5);
    this._gradientFallback.endFill();

    this.addChild(this._gradientFallback);
    this.addChild(this._backSprite);
};

/**
 * Center a sprite on the screen.
 * @param {Sprite} sprite - The sprite to center
 */
CY_Scene_Title.prototype.centerSprite = function (sprite) {
    sprite.x = Graphics.width / 2;
    sprite.y = Graphics.height / 2;
    sprite.anchor.x = 0.5;
    sprite.anchor.y = 0.5;
};

//-----------------------------------------------------------------------------
// Side Stripe Creation with CRT Shader Effects
//-----------------------------------------------------------------------------

/**
 * Create the vertical dark red stripe on the left side with CRT effects.
 * Features: scanlines, borders, inner shadow, and CRT glitch shader.
 */
CY_Scene_Title.prototype.createSideStripe = function () {
    var stripeWidth = 320;
    var stripeX = 60;
    var stripeHeight = Graphics.height;

    // Create container for the stripe and effects
    this._sideStripeContainer = new PIXI.Container();
    this._sideStripeContainer.x = stripeX;
    this._sideStripeContainer.y = 0;

    // Create base stripe sprite
    this._sideStripeSprite = new Sprite();
    this._sideStripeSprite.bitmap = new Bitmap(stripeWidth, stripeHeight);

    var bmp = this._sideStripeSprite.bitmap;
    var ctx = bmp._context;

    // Base fill with semi-transparent dark red
    bmp.fillRect(0, 0, stripeWidth, stripeHeight, 'rgba(132, 38, 36, 0.37)');

    // Draw inner box shadow effect (left and right only)
    this.drawInnerBoxShadow(ctx, stripeWidth, stripeHeight);

    // Draw scanlines effect
    this.drawScanlines(ctx, stripeWidth, stripeHeight);

    // Draw left and right borders
    var borderWidth = 2;
    var borderColor = 'rgba(255, 97, 88, 0.6)';
    bmp.fillRect(0, 0, borderWidth, stripeHeight, borderColor);
    bmp.fillRect(stripeWidth - borderWidth, 0, borderWidth, stripeHeight, borderColor);

    bmp._baseTexture.update();

    this._sideStripeContainer.addChild(this._sideStripeSprite);

    // Apply CRT glitch filter if PIXI filters are available
    this.applyCRTFilter();

    this.addChild(this._sideStripeContainer);
};

/**
 * Apply CRT-like glitch filter to the side stripe.
 */
CY_Scene_Title.prototype.applyCRTFilter = function () {
    // Create custom CRT filter using PIXI
    if (!PIXI.Filter) return;

    var crtVertexShader = null; // Use default vertex shader

    var crtFragmentShader = `
        precision mediump float;
        
        varying vec2 vTextureCoord;
        uniform sampler2D uSampler;
        uniform float uTime;
        uniform float uNoiseIntensity;
        uniform float uScanlineIntensity;
        uniform float uGlitchIntensity;
        
        // Pseudo-random function
        float rand(vec2 co) {
            return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
        }
        
        void main(void) {
            vec2 uv = vTextureCoord;
            
            // Glitch offset (horizontal displacement)
            float glitchLine = step(0.99, rand(vec2(uTime * 0.1, floor(uv.y * 50.0))));
            float glitchOffset = glitchLine * (rand(vec2(uTime, uv.y)) - 0.5) * uGlitchIntensity;
            uv.x += glitchOffset;
            
            // Sample the texture
            vec4 color = texture2D(uSampler, uv);
            
            // Scanlines
            float scanline = sin(uv.y * 800.0) * 0.5 + 0.5;
            scanline = pow(scanline, 1.5) * uScanlineIntensity;
            color.rgb -= scanline * 0.1;
            
            // Noise
            float noise = rand(uv + uTime) * uNoiseIntensity;
            color.rgb += noise * 0.05;
            
            // Chromatic aberration (subtle RGB split)
            float aberration = 0.002;
            color.r = texture2D(uSampler, vec2(uv.x + aberration, uv.y)).r;
            color.b = texture2D(uSampler, vec2(uv.x - aberration, uv.y)).b;
            
            // Vignette on edges
            float vignette = 1.0 - smoothstep(0.3, 0.7, abs(uv.x - 0.5) * 2.0);
            color.rgb *= 0.8 + vignette * 0.2;
            
            gl_FragColor = color;
        }
    `;

    try {
        this._crtFilter = new PIXI.Filter(crtVertexShader, crtFragmentShader, {
            uTime: 0.0,
            uNoiseIntensity: 0.3,
            uScanlineIntensity: 0.4,
            uGlitchIntensity: 0.02
        });

        this._sideStripeContainer.filters = [this._crtFilter];
        this._crtTime = 0;
    } catch (e) {
        console.warn('CRT filter not supported:', e);
    }
};

/**
 * Update CRT shader time uniform for animation.
 */
CY_Scene_Title.prototype.updateCRTFilter = function () {
    if (this._crtFilter && this._crtFilter.uniforms) {
        this._crtTime += 0.016; // ~60fps
        this._crtFilter.uniforms.uTime = this._crtTime;

        // Random glitch spikes
        if (Math.random() < 0.02) {
            this._crtFilter.uniforms.uGlitchIntensity = 0.05 + Math.random() * 0.1;
        } else {
            this._crtFilter.uniforms.uGlitchIntensity *= 0.95; // Decay
            if (this._crtFilter.uniforms.uGlitchIntensity < 0.02) {
                this._crtFilter.uniforms.uGlitchIntensity = 0.02;
            }
        }
    }
};

/**
 * Draw inner box shadow effect on the stripe.
 * Creates depth by darkening left and right edges only.
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} width - Width of the stripe
 * @param {number} height - Height of the stripe
 */
CY_Scene_Title.prototype.drawInnerBoxShadow = function (ctx, width, height) {
    var shadowColor = 'rgba(132, 38, 36, 0.5)'; // #842624 with opacity
    var shadowSize = 40;

    // Extend beyond top and bottom to hide those shadows
    var extendY = -100;
    var extendedHeight = height + 200;

    ctx.save();

    // Left edge shadow (gradient from dark to transparent)
    var leftGradient = ctx.createLinearGradient(0, 0, shadowSize, 0);
    leftGradient.addColorStop(0, shadowColor);
    leftGradient.addColorStop(1, 'rgba(132, 38, 36, 0)');
    ctx.fillStyle = leftGradient;
    ctx.fillRect(0, extendY, shadowSize, extendedHeight);

    // Right edge shadow
    var rightGradient = ctx.createLinearGradient(width - shadowSize, 0, width, 0);
    rightGradient.addColorStop(0, 'rgba(132, 38, 36, 0)');
    rightGradient.addColorStop(1, shadowColor);
    ctx.fillStyle = rightGradient;
    ctx.fillRect(width - shadowSize, extendY, shadowSize, extendedHeight);

    ctx.restore();
};

/**
 * Draw scanlines effect on the stripe.
 * Creates horizontal lines with varying opacity for CRT/cyberpunk feel.
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {number} width - Width of the stripe
 * @param {number} height - Height of the stripe
 */
CY_Scene_Title.prototype.drawScanlines = function (ctx, width, height) {
    ctx.save();

    var lineHeight = 2;
    var gap = 2;
    var baseColor = [132, 38, 36]; // #842624 RGB

    for (var y = 0; y < height; y += lineHeight + gap) {
        // Vary opacity for more organic look
        var opacityVariation = 0.08 + Math.random() * 0.12; // 0.08 to 0.20
        ctx.fillStyle = 'rgba(' + baseColor[0] + ',' + baseColor[1] + ',' + baseColor[2] + ',' + opacityVariation + ')';
        ctx.fillRect(0, y, width, lineHeight);
    }

    ctx.restore();
};

//-----------------------------------------------------------------------------
// Spine Character Creation
//-----------------------------------------------------------------------------

/**
 * Creates the Spine character if the MpiShowSpine plugin is active and data is loaded.
 */
CY_Scene_Title.prototype.createSpineDisplay = function () {
    // 1. Safety Check: Is MpiShowSpine imported and is the data object ready?
    if (typeof Makonet === 'undefined' || !Makonet['MpiShowSpine'] || !Makonet['MpiShowSpine'].spineData) {
        console.error("MpiShowSpine plugin is missing!");
        return;
    }

    var spineName = "seele";
    var animName = "animation";

    // 2. Check if the specific file 'seele' is loaded
    var spineData = Makonet['MpiShowSpine'].spineData[spineName];

    if (spineData) {
        try {
            // Create the PIXI Spine object directly
            this._titleSpine = new PIXI.spine.Spine(spineData);

            // Set Coordinates
            // X = Graphics.width - 500 as requested
            this._titleSpine.x = Graphics.width - 500;

            // Y position: Spine origins are usually at the feet. 
            // We set it to the bottom of the screen (adjust -50 as needed)
            this._titleSpine.y = Graphics.height - 50;

            // Set Scale (75% as requested)
            this._titleSpine.scale.set(0.75, 0.75);

            // Play Animation (Track 0, Name, Loop=True)
            this._titleSpine.state.setAnimation(0, animName, true);

            // Add to the scene
            this.addChild(this._titleSpine);

        } catch (e) {
            console.warn("CY_Scene_Title: Failed to initialize Spine animation.", e);
        }
    } else {
        console.log("CY_Scene_Title: Spine data for '" + spineName + "' not found. Make sure it is in the Plugin Parameters.");
    }
};

//-----------------------------------------------------------------------------
// Logo Creation
//-----------------------------------------------------------------------------

/**
 * Create the game logo/title sprite.
 * Requirement 3.2: Game logo/title on left side of screen with yellow text
 */
CY_Scene_Title.prototype.createLogo = function () {
    this._logoSprite = new Sprite();
    this._logoSprite.bitmap = new Bitmap(300, 100);

    // Position on left side, above the command menu
    this._logoSprite.x = 80;
    this._logoSprite.y = Math.floor(Graphics.boxHeight / 2) - 150;

    // Draw game title with Cyberpunk styling (yellow text)
    const bmp = this._logoSprite.bitmap;
    bmp.fontFace = 'GameFont';
    bmp.fontSize = 48;
    bmp.textColor = CY_System.Colors.yellow;
    bmp.outlineColor = 'rgba(0, 0, 0, 0.8)';
    bmp.outlineWidth = 4;
    bmp.drawText($dataSystem.gameTitle, 0, 0, 300, 60, 'left');

    this.addChild(this._logoSprite);
};

//-----------------------------------------------------------------------------
// Command Window Creation
//-----------------------------------------------------------------------------

/**
 * Create the command window with Cyberpunk styling.
 * Requirement 3.3: Command menu below logo on left side
 */
CY_Scene_Title.prototype.createCommandWindow = function () {
    this._commandWindow = new CY_Window_TitleCommand();

    // Wire command handlers
    this._commandWindow.setHandler('newGame', this.commandNewGame.bind(this));
    this._commandWindow.setHandler('continue', this.commandContinue.bind(this));
    this._commandWindow.setHandler('loadGame', this.commandLoadGame.bind(this));
    this._commandWindow.setHandler('options', this.commandOptions.bind(this));
    this._commandWindow.setHandler('battleTest', this.commandBattleTest.bind(this));
    this._commandWindow.setHandler('phaser', this.commandPhaser.bind(this));
    this._commandWindow.setHandler('charPick', this.commandCharPick.bind(this));
    this._commandWindow.setHandler('spine', this.commandSpine.bind(this));
    this._commandWindow.setHandler('lobby', this.commandLobby.bind(this));

    this.addChild(this._commandWindow);
};

//-----------------------------------------------------------------------------
// Command Handlers
//-----------------------------------------------------------------------------

/**
 * Handle New Game command.
 * Sets up a new game and transitions to the map scene.
 */
CY_Scene_Title.prototype.commandNewGame = function () {
    DataManager.setupNewGame();
    this._commandWindow.close();
    this.fadeOutAll();

    // Use CY_Scene_Loading if available
    if (typeof CY_Scene_Loading !== 'undefined') {
        CY_Scene_Loading.prepare(Scene_Map);
        SceneManager.goto(CY_Scene_Loading);
    } else {
        SceneManager.goto(Scene_Map);
    }
};

/**
 * Handle Continue command.
 * Loads the most recent save file.
 */
CY_Scene_Title.prototype.commandContinue = function () {
    this._commandWindow.close();
    // Use CY_Scene_Load if available
    if (typeof CY_Scene_Load !== 'undefined') {
        SceneManager.push(CY_Scene_Load);
    } else {
        SceneManager.push(Scene_Load);
    }
};

/**
 * Handle Load Game command.
 * Opens the load game scene.
 */
CY_Scene_Title.prototype.commandLoadGame = function () {
    this._commandWindow.close();
    // Use CY_Scene_Load if available
    if (typeof CY_Scene_Load !== 'undefined') {
        SceneManager.push(CY_Scene_Load);
    } else {
        SceneManager.push(Scene_Load);
    }
};

/**
 * Handle Options/Settings command.
 * Opens the options scene (CY_Scene_Options when available).
 */
CY_Scene_Title.prototype.commandOptions = function () {
    this._commandWindow.close();
    // Use CY_Scene_Options if available, otherwise fall back to Scene_Options
    if (typeof CY_Scene_Options !== 'undefined') {
        SceneManager.push(CY_Scene_Options);
    } else {
        SceneManager.push(Scene_Options);
    }
};

/**
 * Handle Battle Test command.
 * Launches CY_Scene_Battle with test actors/enemies.
 */
CY_Scene_Title.prototype.commandBattleTest = function () {
    this._commandWindow.close();
    this.fadeOutAll();

    // Initialize basic game data
    DataManager.setupNewGame();

    // Setup Test Party (Actors 1, 2, 3)
    $gameParty._actors = [];
    $gameParty.addActor(1);
    $gameParty.addActor(2);
    $gameParty.addActor(3);

    // Setup Battle Manager with dummy troop
    BattleManager.setup(1, true, true);
    BattleManager.setBattleTest(true);

    // Setup Test Troop (Enemies 1, 2, 3)
    $gameTroop._enemies = [];
    for (var i = 1; i <= 3; i++) {
        var enemy = new Game_Enemy(i, 0, 0);
        $gameTroop._enemies.push(enemy);
    }
    $gameTroop.makeUniqueNames();

    // Launch CY Battle Scene
    SceneManager.push(CY_Scene_Battle);
};

CY_Scene_Title.prototype.commandPhaser = function () {
    this._commandWindow.close();
    this.fadeOutAll();
    SceneManager.goto(Scene_PhaserTest);
};

CY_Scene_Title.prototype.commandCharPick = function () {
    this._commandWindow.close();
    SceneManager.goto(CY_Scene_CharacterPick);
};

CY_Scene_Title.prototype.commandSpine = function () {
    this._commandWindow.close();
    this.fadeOutAll();
    SceneManager.goto(Scene_SpineTest);
};

CY_Scene_Title.prototype.commandLobby = function () {
    this._commandWindow.close();
    // Setup dummy game data if needed since we are bypassing New Game
    if (!$gameParty) {
        DataManager.setupNewGame();
    }
    SceneManager.goto(CY_Scene_Lobby);
};

//-----------------------------------------------------------------------------
// Music
//-----------------------------------------------------------------------------

/**
 * Play the title screen background music.
 * Requirement 3.4: Plays title BGM on scene start
 */
CY_Scene_Title.prototype.playTitleMusic = function () {
    AudioManager.playBgm($dataSystem.titleBgm);
    AudioManager.stopBgs();
    AudioManager.stopMe();
};


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Scene_Loading.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Loading Screen
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Scene_Loading - A transition scene that simulates loading with
 * Cyberpunk-styled visuals (Lens distortion, spinner, etc).
 *
 * Usage:
 * CY_Scene_Loading.prepare(NextSceneClass);
 * SceneManager.push(CY_Scene_Loading);
 */

//=============================================================================
// CY_Loading_Visuals
// Reuseable PIXI Container for the loading UI
//=============================================================================

function CY_Loading_Visuals() {
    this.initialize.apply(this, arguments);
}

CY_Loading_Visuals.prototype = Object.create(PIXI.Container.prototype);
CY_Loading_Visuals.prototype.constructor = CY_Loading_Visuals;

CY_Loading_Visuals.prototype.initialize = function () {
    PIXI.Container.call(this);
    this._width = Graphics.width;
    this._height = Graphics.height;
    this._loadingMessages = [
        "Shooting while moving is less accurate than when in stable position.",
        "Use your scanner to identify enemy weaknesses before engaging.",
        "Tech weapons can shoot through cover.",
        "Visit ripperdocs to upgrade your cyberware.",
        "Netrunning requires a cyberdeck equipped with quickhacks."
    ];

    // Check for minimal mode (First boot)
    this._isMinimal = typeof $dataSystem === 'undefined' || !$dataSystem;

    // Scaling Logic
    this._uiScale = 1.0;
    // Base: 1600x800. Scale if < 1600 or > 2000
    if (this._width < 1200) {
        var baseW = 1200;
        var baseH = 800;
        var sW = this._width / baseW;
        var sH = this._height / baseH;
        this._uiScale = Math.min(sW, sH);
    } else if (this._width > 2000) {
        var baseW = 2000;
        var baseH = 1000;
        var sW = this._width / baseW;
        var sH = this._height / baseH;
        this._uiScale = Math.min(sW, sH);
    }

    this.createBackground();
    this.createUILayer();
};

CY_Loading_Visuals.prototype.createBackground = function () {
    if (this._isMinimal) {
        this._gradientFallback = new PIXI.Graphics();
        this._gradientFallback.beginFill(0x000000);
        this._gradientFallback.drawRect(0, 0, this._width, this._height);
        this._gradientFallback.endFill();
        this.addChild(this._gradientFallback);
        return;
    }

    var bgName = $dataSystem && $dataSystem.title1Name || "Castle";
    var bitmap = ImageManager.loadTitle1(bgName);

    this._backSprite = new Sprite(bitmap);
    this._backSprite.anchor.x = 0.5;
    this._backSprite.anchor.y = 0.5;
    this._backSprite.x = this._width / 2;
    this._backSprite.y = this._height / 2;

    // Gradient Fallback Logic
    this._gradientFallback = new PIXI.Graphics();
    this._gradientFallback.beginFill(0x0a0a0a); // Dark bg
    this._gradientFallback.drawRect(0, 0, this._width, this._height);
    this._gradientFallback.beginFill(0x842624, 0.2); // Dark Red
    this._gradientFallback.drawCircle(this._width / 2, this._height / 2, this._width / 1.5);
    this._gradientFallback.endFill();

    this.addChild(this._gradientFallback);
    this.addChild(this._backSprite);
};

CY_Loading_Visuals.prototype.updateBackground = function () {
    if (this._isMinimal) return;

    if (this._backSprite && this._backSprite.bitmap && this._backSprite.bitmap.isReady()) {
        this._backSprite.visible = true;
        this._gradientFallback.visible = false;
        // Update scale to fill screen
        var scaleX = this._width / this._backSprite.bitmap.width;
        var scaleY = this._height / this._backSprite.bitmap.height;
        var scale = Math.max(scaleX, scaleY); // Cover
        this._backSprite.scale.set(scale, scale);
    } else {
        if (this._backSprite) this._backSprite.visible = false;
        if (this._gradientFallback) this._gradientFallback.visible = true;
    }
};

CY_Loading_Visuals.prototype.createUILayer = function () {
    this._uiContainer = new PIXI.Container();
    this._uiContainer.filterArea = new PIXI.Rectangle(0, 0, this._width, this._height);
    this.addChild(this._uiContainer);

    if (this._isMinimal) {
        this.createSpinner();
        return;
    }

    this.createLensDistortion();
    this.createVisualElements();
    this.createProgressBar();
    this.createSpinner();
    this.createTextElements();
};

CY_Loading_Visuals.prototype.createLensDistortion = function () {
    if (!PIXI.Filter) return;

    var crtFragmentShader = `
    precision mediump float;
    
    varying vec2 vTextureCoord;
    uniform sampler2D uSampler;
    uniform float uTime;
    uniform float uDistortion;
    uniform float uGhostOffset;
    uniform float uGhostOpacity;
    uniform float uEdgeNoiseWidth;
    
    vec2 barrelDistortion(vec2 coord, float amt) {
        vec2 cc = coord - 0.5;
        float dist = dot(cc, cc);
        return coord + cc * dist * amt;
    }
    
    void main(void) {
        vec2 uv = barrelDistortion(vTextureCoord, uDistortion);
        
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
            gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0); 
            return;
        }
        
        vec4 color = texture2D(uSampler, uv);
        
        // Ghosting
        vec2 ghostUV = barrelDistortion(vTextureCoord + vec2(uGhostOffset, uGhostOffset * 0.6), uDistortion);
        if (ghostUV.x >= 0.0 && ghostUV.x <= 1.0 && ghostUV.y >= 0.0 && ghostUV.y <= 1.0) {
            vec4 ghost = texture2D(uSampler, ghostUV);
            color.rgb = color.rgb - ghost.rgb * uGhostOpacity;
        }
        
        // Vignette
        float vignette = 1.0 - dot(vTextureCoord - 0.5, vTextureCoord - 0.5) * 0.3;
        color.rgb *= vignette;
        
        gl_FragColor = color;
    }
    `;

    try {
        this._lensFilter = new PIXI.Filter(null, crtFragmentShader, {
            uTime: { type: "1f", value: 0.0 },
            uDistortion: { type: "1f", value: -0.05 },
            uGhostOffset: { type: "1f", value: 0.002 },
            uGhostOpacity: { type: "1f", value: 0.15 },
            uEdgeNoiseWidth: { type: "1f", value: 0.05 },
        });
        this._uiContainer.filters = [this._lensFilter];
    } catch (e) {
        console.warn("CY_Loading_Visuals: Failed to create lens filter", e);
    }
};

CY_Loading_Visuals.prototype.createVisualElements = function () {
    var g = new PIXI.Graphics();
    this._uiContainer.addChild(g);

    var w = this._width;
    var h = this._height;
    var s = this._uiScale;

    var barHeight = 90 * s;
    var redColor = parseInt(CY_System.Colors.lightRed.replace("#", ""), 16);

    // Black Bars
    g.beginFill(0x000000);
    g.drawRect(0, 0, w, barHeight + 5 * s);
    g.drawRect(w * 0.25, 0, w * 0.75, barHeight + 10 * s);
    g.drawRect(0, h - barHeight - 5 * s, w, barHeight + 5 * s);
    g.drawRect(w * 0.75, h - barHeight - 10 * s, w, 10 * s);
    g.endFill();

    // Red Lines with Jumps
    g.lineStyle(2 * s, redColor, 1);

    var lineYTop = barHeight + 5 * s;
    var jumpXTop = w * 0.25;
    g.moveTo(0, lineYTop);
    g.lineTo(jumpXTop, lineYTop);
    g.lineTo(jumpXTop, lineYTop + 5 * s);
    g.lineTo(w, lineYTop + 5 * s);

    var lineYBot = h - barHeight - 5 * s;
    var jumpXBot = w * 0.75;
    g.moveTo(0, lineYBot);
    g.lineTo(jumpXBot, lineYBot);
    g.lineTo(jumpXBot, lineYBot - 5 * s);
    g.lineTo(w, lineYBot - 5 * s);

    // Top Left Boxes
    g.lineStyle(1 * s, redColor, 0.8);
    g.beginFill(0x000000, 0.5);
    g.drawRect(40 * s, 25 * s, 160 * s, 30 * s);
    g.endFill();

    g.lineStyle(1 * s, redColor, 0.8);
    g.beginFill(0x000000, 0.5);
    g.drawRect(200 * s, 25 * s, 380 * s, 30 * s);
    g.endFill();

    // Bottom Right Box
    var brX = w - (210 * s) - (20 * s);
    var brY = h - (65 * s);
    g.lineStyle(1 * s, redColor);
    g.moveTo(brX, brY);
    g.lineTo(brX + (150 * s), brY);
    g.lineTo(brX + (170 * s), brY + (20 * s));
    g.lineTo(brX, brY + (20 * s));
    g.closePath();

    // Arrow Icon
    g.lineStyle(3 * s, redColor);
    g.drawPolygon([
        brX + 6 * s, brY + 14 * s,
        brX + 6 * s, brY + 6 * s,
        brX + 8 * s, brY + 6 * s,
        brX + 14 * s, brY + 12 * s,
        brX + 20 * s, brY + 12 * s,
    ]);
    g.moveTo(brX + 14 * s, brY + 6 * s);
    g.lineTo(brX + 20 * s, brY + 6 * s);

    this._brY = brY;
};

CY_Loading_Visuals.prototype.createProgressBar = function () {
    var redColor = parseInt(CY_System.Colors.lightRed.replace('#', ''), 16);
    var w = this._width;
    var s = this._uiScale;

    var barWidth = 280 * s;
    var barHeight = 12 * s;
    var x = w - (90 * s) - (45 * s) - barWidth;
    var y = (80 * s) - (barHeight / 2); // Corrected Y from user feedback

    this._progressBarContainer = new PIXI.Container();
    this._progressBarContainer.x = x;
    this._progressBarContainer.y = y;
    this._uiContainer.addChild(this._progressBarContainer);

    var g = new PIXI.Graphics();
    g.lineStyle(2 * s, redColor);
    g.drawRect(0, 0, barWidth, barHeight);
    this._progressBarContainer.addChild(g);

    this._progressBarFill = new PIXI.Graphics();
    this._progressBarFill.beginFill(redColor);
    this._progressBarFill.drawRect(0, 0, barWidth - (8 * s), barHeight - (6 * s));
    this._progressBarFill.endFill();
    this._progressBarFill.scale.x = 0;
    this._progressBarFill.x = 4 * s;
    this._progressBarFill.y = 3 * s;
    this._progressBarContainer.addChild(this._progressBarFill);

    var label = CY_Main.makeTextSprite(
        "MEM_CHECK...",
        x,
        y - (25 * s),
        100 * s,
        20 * s,
        {
            fontFace: "GameFont",
            fontSize: 14 * s,
            textColor: CY_System.Colors.lightRed,
            align: 'left'
        }
    );
    this._uiContainer.addChild(label);
};

CY_Loading_Visuals.prototype.createSpinner = function () {
    var redColor = parseInt(CY_System.Colors.lightRed.replace("#", ""), 16);
    var w = this._width;
    var s = this._uiScale;

    this._spinnerContainer = new PIXI.Container();
    this._spinnerContainer.x = w - (90 * s);
    this._spinnerContainer.y = 60 * s;
    this._uiContainer.addChild(this._spinnerContainer);

    // Scale the entire spinner container? 
    // Or scale drawing commands?
    // Let's scale the container itself, it's easier for rotation center.
    this._spinnerContainer.scale.set(s);

    var diskBg = new PIXI.Graphics();
    diskBg.beginFill(0xFF6158, 0.05);
    diskBg.drawRect(0, 0, 60, 60);
    diskBg.endFill();
    diskBg.x = -30;
    diskBg.y = -30;
    this._spinnerContainer.addChild(diskBg);

    var diskBorder = new PIXI.Graphics();
    diskBorder.lineStyle(1, redColor, 0.8);
    diskBorder.drawCircle(0, 0, 22);
    this._spinnerContainer.addChild(diskBorder);

    var disk = new PIXI.Graphics();
    disk.beginFill(redColor);
    disk.arc(0, 0, 20, 0.2, 2.9);
    disk.arc(0, 0, 8, 2.9, 0.2, true);
    disk.closePath();
    disk.arc(0, 0, 20, 3.3, 6.0);
    disk.arc(0, 0, 8, 6.0, 3.3, true);
    disk.closePath();

    this._spinnerDisk = disk;
    this._spinnerContainer.addChild(disk);

    var corners = new PIXI.Graphics();
    corners.lineStyle(2, redColor);
    var cOff = 28;
    var cLen = 6;
    corners.moveTo(-cOff, -cOff + cLen); corners.lineTo(-cOff, -cOff); corners.lineTo(-cOff + cLen, -cOff);
    corners.moveTo(cOff, -cOff + cLen); corners.lineTo(cOff, -cOff); corners.lineTo(cOff - cLen, -cOff);
    corners.moveTo(cOff, cOff - cLen); corners.lineTo(cOff, cOff); corners.lineTo(cOff - cLen, cOff);
    corners.moveTo(-cOff, cOff - cLen); corners.lineTo(-cOff, cOff); corners.lineTo(-cOff + cLen, cOff);
    this._spinnerContainer.addChild(corners);
};

CY_Loading_Visuals.prototype.createTextElements = function () {
    var s = this._uiScale;
    var ncc_top = 30 * s;

    // Top Left Text
    this._nccamText = CY_Main.makeTextSprite("NCCAM", 45 * s, ncc_top - (10 * s), 200 * s, 40 * s, {
        fontFace: "GameFont", fontSize: 20 * s, textColor: CY_System.Colors.lightRed,
        outlineColor: "#000000", outlineWidth: 4 * s, align: "left"
    });
    this._uiContainer.addChild(this._nccamText);

    this._codeText = CY_Main.makeTextSprite("FC_4350", 130 * s, ncc_top - (6 * s), 120 * s, 32 * s, {
        fontFace: "GameFont", fontSize: 16 * s, textColor: CY_System.Colors.lightRed
    });
    this._uiContainer.addChild(this._codeText);

    // Decorative Text
    this._nccamCodeExtra = CY_Main.makeTextSprite(
        "4RgspUSpK4A8QG 2 BHQD6bwV93ot fRqvIq8BuwOES z2ORbSCicaJighjuMDqG xPcSXaCPD8iD8eJs Sj4 wTXA OQSyfNdAgXXIL ExrqeQ+8t2kE cBw FCTcemo FESd0YiL9z V10jkQ64Obp8f8X6FRbh7x0HhSLI TILHGtA",
        210 * s, 20 * s, 360 * s, 30 * s, {
        fontFace: "GameFont", fontSize: 10 * s, textColor: CY_System.Colors.lightRed,
        outlineColor: "#000000", outlineWidth: 2 * s, align: "left"
    }
    );
    this._uiContainer.addChild(this._nccamCodeExtra);

    this._nccamCodeExtraTwo = CY_Main.makeTextSprite(
        "8iisoVdEumXsB JTw  RUa LyA k C8h478xSiDqqfSQNIvkjb2G CBYhEr8btF OcRgbS2SHqKP+SixjR4014uEehS0G9CceRpcLw8A9X D aGt I6f3OHLQ8 IXDQEzBO8dXIoVpbMe  Xj0FgQAHOSFAQS6fx4TpTLwgJt2qD6wzcP",
        210 * s, 30 * s, 320 * s, 30 * s, {
        fontFace: "GameFont", fontSize: 10 * s, textColor: CY_System.Colors.lightRed,
        outlineColor: "#000000", outlineWidth: 2 * s, align: "left"
    }
    );
    this._uiContainer.addChild(this._nccamCodeExtraTwo);

    // Hint Text
    var hint = this._loadingMessages[Math.floor(Math.random() * this._loadingMessages.length)];
    this._hintText = CY_Main.makeTextSprite(hint, 50 * s, Graphics.height - (80 * s), Graphics.width - (100 * s), 40 * s, {
        fontFace: "GameFont", fontSize: 18 * s, textColor: CY_System.Colors.lightRed,
        outlineColor: "#000000", outlineWidth: 4 * s, align: "left"
    });
    this._uiContainer.addChild(this._hintText);

    // Fx Text
    this._hintTextFxPre1 = CY_Main.makeTextSprite("C8h478xSiDqqfSQN", 50 * s, Graphics.height - (92 * s), 180 * s, 10 * s, {
        fontFace: "GameFont", fontSize: 5 * s, textColor: CY_System.Colors.lightRed,
        outlineColor: "#000000", outlineWidth: 2 * s, align: "left"
    });
    this._uiContainer.addChild(this._hintTextFxPre1);

    this._hintTextFxPre2 = CY_Main.makeTextSprite("Ivkjb2G CBYhEr8btF", 50 * s, Graphics.height - (86 * s), 180 * s, 10 * s, {
        fontFace: "GameFont", fontSize: 5 * s, textColor: CY_System.Colors.lightRed,
        outlineColor: "#000000", outlineWidth: 2 * s, align: "left"
    });
    this._uiContainer.addChild(this._hintTextFxPre2);

    // System Text
    this._sysText = CY_Main.makeTextSprite("SYSTEM_LOADING", Graphics.width - (200 * s), this._brY - (7 * s), 180 * s, 32 * s, {
        fontFace: "GameFont", fontSize: 16 * s, textColor: CY_System.Colors.lightRed,
        outlineColor: "#000000", outlineWidth: 4 * s, align: "left"
    });
    this._uiContainer.addChild(this._sysText);

    this._sysLoadDat = CY_Main.makeTextSprite("█  NC_DR_HQ6AYB5LEL3Y6.", Graphics.width - (225 * s), this._brY + (16 * s), 180 * s, 32 * s, {
        fontFace: "GameFont", fontSize: 6 * s, textColor: CY_System.Colors.lightRed,
        outlineColor: CY_System.Colors.lightRed, outlineWidth: 1 * s, align: "left"
    });
    this._uiContainer.addChild(this._sysLoadDat);
};

CY_Loading_Visuals.prototype.update = function (progress) {
    this.updateBackground();

    if (this._spinnerDisk) {
        this._spinnerDisk.rotation += 0.1;
    }

    if (this._progressBarFill) {
        this._progressBarFill.scale.x = Math.max(0, Math.min(1, progress));
    }
};

//=============================================================================
// CY_Scene_Loading
// Standard Transition Scene
//=============================================================================

function CY_Scene_Loading() {
    this.initialize.apply(this, arguments);
}

CY_Scene_Loading.prototype = Object.create(Scene_Base.prototype);
CY_Scene_Loading.prototype.constructor = CY_Scene_Loading;
CY_Scene_Loading._nextSceneClass = null;

CY_Scene_Loading.prepare = function (nextSceneClass) {
    CY_Scene_Loading._nextSceneClass = nextSceneClass;
};

CY_Scene_Loading.prototype.initialize = function () {
    Scene_Base.prototype.initialize.call(this);
    this._nextSceneClass = CY_Scene_Loading._nextSceneClass || Scene_Map;
    this._maxDuration = 360;
    this._duration = this._maxDuration;
};

CY_Scene_Loading.prototype.create = function () {
    Scene_Base.prototype.create.call(this);
    this._visuals = new CY_Loading_Visuals();
    this.addChild(this._visuals);
};

CY_Scene_Loading.prototype.start = function () {
    Scene_Base.prototype.start.call(this);
};

CY_Scene_Loading.prototype.update = function () {
    Scene_Base.prototype.update.call(this);
    this._duration--;

    var progress = 1 - (this._duration / this._maxDuration);
    this._visuals.update(progress);

    if (this._duration <= 0) {
        if (this._nextSceneClass) {
            SceneManager.goto(this._nextSceneClass);
        } else {
            SceneManager.goto(Scene_Map);
        }
    }
};

CY_Scene_Loading.prototype.resize = function () {
    Scene_Base.prototype.resize.call(this);
    if (this._visuals) {
        this.removeChild(this._visuals);
        this._visuals.destroy();
        this._visuals = new CY_Loading_Visuals();
        this.addChild(this._visuals);
    }
};

//=============================================================================
// Graphics Override (Built-in Loading)
//=============================================================================

// Helper to manage the global loading visual
CY_Scene_Loading.GlobalVisuals = null;
CY_Scene_Loading.GlobalStage = null;

Graphics.startLoading = function () {
    this._loadingCount = 0;
    this._cyLoadingDuration = 0; // Track time

    // Do NOT create GlobalVisuals yet. Wait for delay.

    // Hide default opacity (if any)
    if (this._upperCanvas) {
        this._upperCanvas.style.opacity = 0;
    }

    // We use a custom flag to tell SceneManager/Graphics we are busy
    this._cyLoadingActive = true;
};

Graphics.updateLoading = function () {
    this._loadingCount++;
    this._cyLoadingDuration++;

    this._paintUpperCanvas();
    if (this._upperCanvas) {
        this._upperCanvas.style.opacity = 0; // Force hide
    }

    // Only show full loading screen after 2 seconds (120 frames at 60fps)
    var delayFrames = 120;
    var fadeFrames = 30;

    if (this._cyLoadingDuration > delayFrames) {
        // Time to show the loading screen
        if (!CY_Scene_Loading.GlobalVisuals) {
            CY_Scene_Loading.GlobalVisuals = new CY_Loading_Visuals();
            CY_Scene_Loading.GlobalVisuals.alpha = 0; // Start transparent
        }

        // Calculate fade in
        var fadeProgress = (this._cyLoadingDuration - delayFrames) / fadeFrames;
        CY_Scene_Loading.GlobalVisuals.alpha = Math.min(1, fadeProgress);

        // Update our visuals
        if (CY_Scene_Loading.GlobalVisuals) {
            // Mock progress based on loadingCount or random
            var fakeProgress = (Math.sin(this._loadingCount * 0.05) + 1) / 2;
            CY_Scene_Loading.GlobalVisuals.update(fakeProgress * 0.8);

            // Render manually
            if (Graphics._renderer) {
                Graphics._renderer.render(CY_Scene_Loading.GlobalVisuals);
            }
        }
    }
};

Graphics.endLoading = function () {
    this._clearUpperCanvas();
    if (this._upperCanvas) {
        this._upperCanvas.style.opacity = 0;
    }
    this._cyLoadingActive = false;
    this._cyLoadingDuration = 0;

    // Destroy global visuals to reset state
    if (CY_Scene_Loading.GlobalVisuals) {
        if (Graphics._renderer) {
            CY_Scene_Loading.GlobalVisuals.destroy({ children: true });
        }
        CY_Scene_Loading.GlobalVisuals = null;
    }
};


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Scene_Options.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Options Scene
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Scene_Options - Full-screen tabbed options scene with Cyberpunk styling.
 * Extends Scene_MenuBase with:
 * - Full screen gradient background (dark red to black)
 * - Horizontal tab bar (Sound, Controls, Gameplay) - full width
 * - Centered options list with max dialog width
 * - Bottom action bar - full width
 * - Global L1/R1 tab switching from any active window
 * - Settings persistence via ConfigManager
 */

//-----------------------------------------------------------------------------
// CY_Scene_Options
//
// The full-screen tabbed options scene with Cyberpunk styling.
//-----------------------------------------------------------------------------

function CY_Scene_Options() {
    this.initialize.apply(this, arguments);
}

CY_Scene_Options.prototype = Object.create(Scene_MenuBase.prototype);
CY_Scene_Options.prototype.constructor = CY_Scene_Options;

//-----------------------------------------------------------------------------
// Constants
//-----------------------------------------------------------------------------

CY_Scene_Options.MAX_OPTIONS_WIDTH = 816; // Max width for options content
CY_Scene_Options.TAB_BAR_HEIGHT = 48;
CY_Scene_Options.ACTION_BAR_HEIGHT = 48;
CY_Scene_Options.LENS_PADDING = 0; // Padding to compensate for CRT lens distortion

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

CY_Scene_Options.prototype.initialize = function () {
    Scene_MenuBase.prototype.initialize.call(this);
};

//-----------------------------------------------------------------------------
// Scene Lifecycle
//-----------------------------------------------------------------------------

CY_Scene_Options.prototype.create = function () {
    Scene_MenuBase.prototype.create.call(this);
    this.createGradientBackground();
    this.createTabBar();
    this.createOptionsWindow();
    this.createActionBar();
    // this.applyCRTFilter();
};

CY_Scene_Options.prototype.terminate = function () {
    Scene_MenuBase.prototype.terminate.call(this);
    ConfigManager.save();
};

CY_Scene_Options.prototype.resize = function () {
    Scene_MenuBase.prototype.resize.call(this);

    // 1. Resize Background
    if (this._backgroundSprite) {
        this.removeChild(this._backgroundSprite);
        this.createBackground();
        // Move to bottom
        this.setChildIndex(this._backgroundSprite, 0);
        this.createGradientBackground();
    }

    // 2. Resize TabBar
    if (this._tabBar) {
        var offsets = {
            x: 0, y: 0,
            fullWidth: Graphics.width,
            fullHeight: Graphics.height
        };
        var lensPadding = CY_Scene_Options.LENS_PADDING;
        var tabBarX = Math.floor((Graphics.boxWidth - this._tabBar.width) / 2);
        var tabBarY = offsets.y + lensPadding;
        this._tabBar.move(tabBarX, tabBarY, this._tabBar.width, this._tabBar.height);
    }

    // 3. Resize Options Window
    if (this._optionsWindow) {
        var offsets = {
            x: 0, y: 0,
            fullWidth: Graphics.width,
            fullHeight: Graphics.height
        };
        const pad = 12;
        var lensPadding = CY_Scene_Options.LENS_PADDING;
        var maxWidth = CY_Scene_Options.MAX_OPTIONS_WIDTH;
        var width = Math.min(maxWidth, Graphics.boxWidth - 40);
        var x = Math.floor((Graphics.boxWidth - width) / 2);
        var y = offsets.x + lensPadding + CY_Scene_Options.TAB_BAR_HEIGHT + pad;
        var height = offsets.fullHeight - CY_Scene_Options.TAB_BAR_HEIGHT - CY_Scene_Options.ACTION_BAR_HEIGHT - (lensPadding * 2) - pad * 2;

        this._optionsWindow.move(x, y, width, height);
    }

    // 4. Resize ActionBar
    if (this._actionBar) {
        var offsets = this.getScreenOffsets();
        var lensPadding = CY_Scene_Options.LENS_PADDING;
        var width = offsets.fullWidth;
        var height = CY_Scene_Options.ACTION_BAR_HEIGHT;
        var y = offsets.fullHeight - height - lensPadding + offsets.y;
        this._actionBar.move(offsets.x, y, width, height);
    }
};

CY_Scene_Options.prototype.start = function () {
    Scene_MenuBase.prototype.start.call(this);
    this._tabBar.activate();
    this._lastFocus = 'tabBar';
    this.updateActionBar();
};

//-----------------------------------------------------------------------------
// Background - Full Screen Gradient
//-----------------------------------------------------------------------------

/**
 * Override createBackground to use custom gradient.
 */
CY_Scene_Options.prototype.createBackground = function () {
    // Don't call parent - we create our own background
    this._backgroundSprite = new Sprite();
    this._backgroundSprite.bitmap = new Bitmap(Graphics.width, Graphics.height);
    this.addChild(this._backgroundSprite);
};

/**
 * Create the gradient background.
 * Top: #39141B, Center: #06060E, Bottom: #08090E
 */
CY_Scene_Options.prototype.createGradientBackground = function () {
    if (!this._backgroundSprite) return;

    var bmp = this._backgroundSprite.bitmap;
    var ctx = bmp._context;
    var w = Graphics.width;
    var h = Graphics.height;

    // Create vertical gradient
    var gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#39141B');    // Top - dark red
    gradient.addColorStop(0.5, '#06060E');  // Center - very dark
    gradient.addColorStop(1, '#08090E');    // Bottom - near black

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    bmp._baseTexture.update();
};

//-----------------------------------------------------------------------------
// CRT Lens Distortion Shader with Ghosting
//-----------------------------------------------------------------------------

/**
 * Apply CRT lens distortion filter to the entire scene.
 * Creates pincushion distortion (concave/inward curved edges), sharp ghost shadow,
 * and edge noise trail glitch effect (dead pixel lines on left/right edges).
 */
CY_Scene_Options.prototype.applyCRTFilter = function () {
    if (!PIXI.Filter) return;
    return;

    var crtFragmentShader = `
        precision mediump float;
        
        varying vec2 vTextureCoord;
        uniform sampler2D uSampler;
        uniform float uTime;
        uniform float uDistortion;
        uniform float uGhostOffset;
        uniform float uGhostOpacity;
        uniform float uEdgeNoiseWidth;
        
        // Pseudo-random function
        float rand(vec2 co) {
            return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
        }
        
        // Pincushion distortion function (concave - edges curve inward)
        vec2 pincushionDistortion(vec2 coord, float amt) {
            vec2 cc = coord - 0.5;
            float dist = dot(cc, cc);
            // Negative amount creates pincushion (concave) effect
            return coord + cc * dist * (-amt);
        }
        
        void main(void) {
            // Apply pincushion distortion for concave CRT lens curve effect
            vec2 uv = pincushionDistortion(vTextureCoord, uDistortion);
            
            // Check if we're outside the screen after distortion
            if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
                gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
                return;
            }
            
            // Sample main color - no blur, sharp sampling
            vec4 color = texture2D(uSampler, uv);
            
            // Sharp ghost shadow effect - offset sample without any blur
            vec2 ghostUV = pincushionDistortion(vTextureCoord + vec2(uGhostOffset, uGhostOffset * 0.6), uDistortion);
            if (ghostUV.x >= 0.0 && ghostUV.x <= 1.0 && ghostUV.y >= 0.0 && ghostUV.y <= 1.0) {
                vec4 ghost = texture2D(uSampler, ghostUV);
                // Blend ghost as a sharp darker shadow behind (additive dark)
                color.rgb = color.rgb - ghost.rgb * uGhostOpacity;
            }
            
            // Edge noise trail glitch effect (dead pixel lines on left and right edges)
            float edgeWidth = uEdgeNoiseWidth;
            float leftEdge = smoothstep(0.0, edgeWidth, vTextureCoord.x);
            float rightEdge = smoothstep(0.0, edgeWidth, 1.0 - vTextureCoord.x);
            
            // Create blocky noise pattern (6px x 2px rectangles feel)
            float blockY = floor(vTextureCoord.y * 180.0); // Vertical blocks
            float blockTime = floor(uTime * 8.0); // Slow movement
            
            // Left edge glitch
            if (vTextureCoord.x < edgeWidth) {
                float noiseVal = rand(vec2(blockY * 0.1, blockTime + 1.0));
                float glitchChance = rand(vec2(blockY, blockTime * 0.5));
                
                // Random glitch blocks - some bright, some dark (dead pixels)
                if (glitchChance > 0.985) {
                    // Bright glitch pixel
                    float intensity = noiseVal * 0.4 * (1.0 - leftEdge);
                    color.rgb += vec3(intensity * 0.3, intensity * 0.8, intensity * 0.9);
                } else if (glitchChance > 0.85) {
                    // Dark dead pixel
                    color.rgb *= leftEdge + 0.1;
                }
            }
            
            // Right edge glitch
            if (vTextureCoord.x > 1.0 - edgeWidth) {
                float noiseVal = rand(vec2(blockY * 0.1 + 100.0, blockTime + 2.0));
                float glitchChance = rand(vec2(blockY + 50.0, blockTime * 0.5 + 1.0));
                
                // Random glitch blocks
                if (glitchChance > 0.985) {
                    // Bright glitch pixel (cyan-ish)
                    float intensity = noiseVal * 0.4 * (1.0 - rightEdge);
                    color.rgb += vec3(intensity * 0.2, intensity * 0.7, intensity * 0.8);
                } else if (glitchChance > 0.85) {
                    // Dark dead pixel
                    color.rgb *= rightEdge + 0.1;
                }
            }
            
            // Very subtle scanlines (reduced to not affect readability)
            float scanline = sin(uv.y * 600.0) * 0.5 + 0.5;
            scanline = pow(scanline, 3.0) * 0.015;
            color.rgb -= scanline;
            
            // Slight vignette at edges
            float vignette = 1.0 - dot(vTextureCoord - 0.5, vTextureCoord - 0.5) * 0.3;
            color.rgb *= vignette;
            
            gl_FragColor = color;
        }
    `;

    try {
        this._crtFilter = new PIXI.Filter(null, crtFragmentShader, {
            uTime: 0.0,
            uDistortion: 0.16,      // Pincushion distortion amount (2x stronger)
            uGhostOffset: 0.002,    // Sharp ghost shadow offset
            uGhostOpacity: 0.12,    // Ghost shadow opacity (subtle but visible)
            uEdgeNoiseWidth: 0.025  // Width of edge noise effect (2.5% of screen)
        });

        // Apply filter only if CRT shader is enabled (default to true)
        var crtEnabled = ConfigManager.crtShader !== false;
        if (crtEnabled) {
            this.filters = [this._crtFilter];
        }
        this._crtTime = 0;
    } catch (e) {
        console.warn('CRT filter not supported:', e);
    }
};

/**
 * Update CRT shader time uniform for animation.
 * Also checks if CRT shader is enabled in settings.
 */
CY_Scene_Options.prototype.updateCRTFilter = function () {
    // Check if CRT shader is enabled (default to true if not set)
    var crtEnabled = ConfigManager.crtShader !== false;

    if (this._crtFilter) {
        // Toggle filter visibility based on setting
        if (crtEnabled && !this.filters) {
            this.filters = [this._crtFilter];
        } else if (!crtEnabled && this.filters) {
            this.filters = null;
        }

        // Update animation if enabled
        if (crtEnabled && this._crtFilter.uniforms) {
            this._crtTime += 0.016;
            this._crtFilter.uniforms.uTime = this._crtTime;
        }
    }
};


//-----------------------------------------------------------------------------
// Window Creation - Full Width Tab Bar and Action Bar, Centered Options
//-----------------------------------------------------------------------------

/**
 * Calculate the offset needed to go from boxWidth/boxHeight to full screen.
 */
CY_Scene_Options.prototype.getScreenOffsets = function () {
    return {
        x: -Math.floor((Graphics.width - Graphics.boxWidth) / 2),
        y: -Math.floor((Graphics.height - Graphics.boxHeight) / 2),
        fullWidth: Graphics.width,
        fullHeight: Graphics.height
    };
};

/**
 * Create the tab bar window - centered at top with fixed width.
 */
CY_Scene_Options.prototype.createTabBar = function () {
    var offsets = {
        x: 0, y: 0,
        fullWidth: Graphics.width,
        fullHeight: Graphics.height
    }; // this.getScreenOffsets();
    var lensPadding = CY_Scene_Options.LENS_PADDING;

    this._tabBar = new CY_Window_TabBar(['SOUND', 'CONTROLS', 'GAMEPLAY']);
    // Center the tab bar horizontally, add top padding for lens compensation
    var tabBarX = Math.floor((Graphics.boxWidth - this._tabBar.width) / 2);
    var tabBarY = offsets.y + lensPadding;
    this._tabBar.move(tabBarX, tabBarY, this._tabBar.width, this._tabBar.height);
    this._tabBar.setHandler('ok', this.onTabOk.bind(this));
    this._tabBar.setHandler('cancel', this.popScene.bind(this));
    this._tabBar.opacity = 0; // Transparent window chrome
    // Make the custom CY background fully transparent
    if (this._tabBar._cyBackSprite) {
        this._tabBar._cyBackSprite.bitmap.clear();
        this._tabBar._cyBackSprite.visible = false;
    }
    this.addWindow(this._tabBar);
};

/**
 * Create the options window - centered with max width, transparent background.
 */
CY_Scene_Options.prototype.createOptionsWindow = function () {
    var offsets = {
        x: 0, y: 0,
        fullWidth: Graphics.width,
        fullHeight: Graphics.height
    };
    const pad = 12;

    var lensPadding = CY_Scene_Options.LENS_PADDING;
    var maxWidth = CY_Scene_Options.MAX_OPTIONS_WIDTH;
    var width = Math.min(maxWidth, Graphics.boxWidth - 40);
    var x = Math.floor((Graphics.boxWidth - width) / 2); // Centered within boxWidth
    // Position below tab bar with lens padding
    var y = offsets.x + lensPadding + CY_Scene_Options.TAB_BAR_HEIGHT + pad;
    // Height accounts for both top and bottom lens padding
    var height = offsets.fullHeight - CY_Scene_Options.TAB_BAR_HEIGHT - CY_Scene_Options.ACTION_BAR_HEIGHT - (lensPadding * 2) - pad * 2;

    this._optionsWindow = new CY_Window_OptionsList(x, y, width, height);
    this._optionsWindow.setHandler('cancel', this.onOptionsCancel.bind(this));
    this._optionsWindow.opacity = 0; // Transparent window chrome
    // Make the custom CY background fully transparent
    if (this._optionsWindow._cyBackSprite) {
        this._optionsWindow._cyBackSprite.bitmap.clear();
        this._optionsWindow._cyBackSprite.visible = false;
    }
    this.addWindow(this._optionsWindow);

    this.loadTabOptions(0);
};

/**
 * Create the action bar window - full width at bottom.
 */
CY_Scene_Options.prototype.createActionBar = function () {
    var offsets = this.getScreenOffsets();
    var lensPadding = CY_Scene_Options.LENS_PADDING;
    var width = offsets.fullWidth;
    var height = CY_Scene_Options.ACTION_BAR_HEIGHT;
    // Position with bottom lens padding
    var y = offsets.fullHeight - height - lensPadding + offsets.y;

    this._actionBar = new CY_Window_ActionBar();
    this._actionBar.move(offsets.x, y, width, height);
    this._actionBar.opacity = 0; // Transparent window chrome
    // Make the custom CY background fully transparent
    if (this._actionBar._cyBackSprite) {
        this._actionBar._cyBackSprite.bitmap.clear();
        this._actionBar._cyBackSprite.visible = false;
    }
    this.updateActionBar();
    this.addWindow(this._actionBar);
};

/**
 * Update action bar based on current active window.
 */
CY_Scene_Options.prototype.updateActionBar = function () {
    if (!this._actionBar) return;

    var actions = [];

    if (this._tabBar && this._tabBar.active) {
        actions = [
            { button: 'B', label: 'Back' },
            { button: 'L1', label: 'Prev Tab' },
            { button: 'R1', label: 'Next Tab' },
            { button: 'A', label: 'Select' }
        ];
    } else if (this._optionsWindow && this._optionsWindow.active) {
        actions = [
            { button: 'B', label: 'Back' },
            { button: 'L1', label: 'Prev Tab' },
            { button: 'R1', label: 'Next Tab' },
            { button: 'A', label: 'Adjust' }
        ];
    } else {
        actions = [
            { button: 'B', label: 'Close' },
            { button: 'A', label: 'Select' }
        ];
    }

    this._actionBar.setActions(actions);
};

//-----------------------------------------------------------------------------
// Data Logic
//-----------------------------------------------------------------------------

CY_Scene_Options.prototype.loadTabOptions = function (tabIndex) {
    var options = [];

    switch (tabIndex) {
        case 0: // SOUND
            options = [
                { type: 'header', label: 'Volume' },
                { type: 'slider', label: 'Master Volume', symbol: 'bgmVolume', step: 20 },
                { type: 'slider', label: 'SFX Volume', symbol: 'seVolume', step: 20 },
                { type: 'slider', label: 'Music Volume', symbol: 'meVolume', step: 20 },
                { type: 'header', label: 'Misc' },
                { type: 'toggle', label: 'Mute Detection Sounds', symbol: 'muteDetection' }
            ];
            break;

        case 1: // CONTROLS
            options = [
                { type: 'header', label: 'Input' },
                { type: 'toggle', label: 'Always Dash', symbol: 'alwaysDash' },
                { type: 'toggle', label: 'Command Remember', symbol: 'commandRemember' }
            ];
            break;

        case 2: // GAMEPLAY
            options = [
                { type: 'header', label: 'Display' },
                { type: 'toggle', label: 'CRT Shader Effect', symbol: 'crtShader' },
                { type: 'toggle', label: 'Show Damage Numbers', symbol: 'showDamage' },
                { type: 'header', label: 'Subtitles' },
                { type: 'toggle', label: 'Cinematic', symbol: 'subtitlesCinematic' },
                { type: 'toggle', label: 'Overhead', symbol: 'subtitlesOverhead' }
            ];
            break;
    }

    this._optionsWindow.setOptions(options);
};

//-----------------------------------------------------------------------------
// Handler Methods
//-----------------------------------------------------------------------------

CY_Scene_Options.prototype.onTabOk = function () {
    this.loadTabOptions(this._tabBar.index());
    this._optionsWindow.activate();
    this._optionsWindow.select(0);
    this.updateActionBar();
};

CY_Scene_Options.prototype.onOptionsCancel = function () {
    this._optionsWindow.deselect();
    this._tabBar.activate();
    this.updateActionBar();
};

//-----------------------------------------------------------------------------
// Input & Update
//-----------------------------------------------------------------------------

CY_Scene_Options.prototype.update = function () {
    Scene_MenuBase.prototype.update.call(this);

    // Update CRT shader animation
    this.updateCRTFilter();
    if (Input.isTriggered('pageup')) {
        this.switchTab(-1);
    } else if (Input.isTriggered('pagedown')) {
        this.switchTab(1);
    }

    // Handle tab bar clicks even when options window is active
    this.updateTabBarClick();

    this.updateActionBarOnFocusChange();
};

/**
 * Check for mouse clicks on the tab bar and switch tabs accordingly.
 * This allows clicking tabs even when the options window has focus.
 */
CY_Scene_Options.prototype.updateTabBarClick = function () {
    if (TouchInput.isTriggered() && this._tabBar) {
        var tabIndex = this._tabBar.getTabIndexAt(TouchInput.x, TouchInput.y);
        if (tabIndex >= 0 && tabIndex !== this._tabBar.index()) {
            // Switch to clicked tab
            this._tabBar.select(tabIndex);
            this.loadTabOptions(tabIndex);

            // If options window was active, keep it active but reset selection
            if (this._optionsWindow.active) {
                this._optionsWindow.select(0);
            }

            SoundManager.playCursor();
        } else if (tabIndex >= 0 && this._optionsWindow.active) {
            // Clicked on current tab while options active - switch focus to tab bar
            this._optionsWindow.deactivate();
            this._optionsWindow.deselect();
            this._tabBar.activate();
            this.updateActionBar();
            SoundManager.playCursor();
        }
    }
};

CY_Scene_Options.prototype.updateActionBarOnFocusChange = function () {
    var currentFocus = this._tabBar.active ? 'tabBar' :
        this._optionsWindow.active ? 'options' : 'none';

    if (this._lastFocus !== currentFocus) {
        this._lastFocus = currentFocus;
        this.updateActionBar();
    }
};

CY_Scene_Options.prototype.switchTab = function (direction) {
    var tabCount = 3;
    var currentIndex = this._tabBar.index();
    var newIndex = (currentIndex + direction + tabCount) % tabCount;

    this._tabBar.select(newIndex);
    this.loadTabOptions(newIndex);

    if (this._optionsWindow.active) {
        this._optionsWindow.select(0);
    }

    SoundManager.playCursor();
};


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Scene_File.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Save/Load Scene
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Scene_File - Cyberpunk-styled save/load scene.
 * Extends CY_Scene_MenuBase with:
 * - Title bar with "Load Game" or "Save Game" text
 * - Save slot list with cut corner styling
 * - Action bar with Select, Delete, Close
 *
 * This plugin requires:
 * - CY_System.js
 * - CY_Scene_MenuBase.js
 * - CY_Window_ActionBar.js
 */

//-----------------------------------------------------------------------------
// CY_Scene_File
//
// Base scene for save/load functionality.
//-----------------------------------------------------------------------------

function CY_Scene_File() {
    this.initialize.apply(this, arguments);
}

CY_Scene_File.prototype = Object.create(CY_Scene_MenuBase.prototype);
CY_Scene_File.prototype.constructor = CY_Scene_File;

//-----------------------------------------------------------------------------
// Constants
//-----------------------------------------------------------------------------

CY_Scene_File.SAVE_SLOT_HEIGHT = 80;
CY_Scene_File.MAX_SAVE_FILES = 20;

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

CY_Scene_File.prototype.initialize = function () {
    CY_Scene_MenuBase.prototype.initialize.call(this);
};

//-----------------------------------------------------------------------------
// Scene Lifecycle
//-----------------------------------------------------------------------------

CY_Scene_File.prototype.create = function () {
    CY_Scene_MenuBase.prototype.create.call(this);
    this.createTitleBar();
    this.createSaveListWindow();
    this.createActionBar();
};

CY_Scene_File.prototype.start = function () {
    CY_Scene_MenuBase.prototype.start.call(this);
    this._saveListWindow.activate();
    this._saveListWindow.select(0);
};

//-----------------------------------------------------------------------------
// Mode (Override in subclasses)
//-----------------------------------------------------------------------------

CY_Scene_File.prototype.mode = function () {
    return 'load'; // Override: 'save' or 'load'
};

CY_Scene_File.prototype.titleText = function () {
    return this.mode() === 'save' ? 'Save Game' : 'Load Game';
};

//-----------------------------------------------------------------------------
// Title Bar
//-----------------------------------------------------------------------------

CY_Scene_File.prototype.ui_margin = 0

CY_Scene_File.prototype.createTitleBar = function () {
    var offsets = this.getScreenOffsets();
    var lensPadding = this.getLensPadding();

    // Title bar sprite - needs negative offset to reach screen edge (scene is positioned at box area)
    this._titleBarSprite = new Sprite();
    this._titleBarSprite.bitmap = new Bitmap(Graphics.width, CY_Scene_MenuBase.TOP_BAR_HEIGHT);
    this._titleBarSprite.x = 0; // offsets.x; // Negative offset to reach left screen edge
    this._titleBarSprite.y = offsets.y + this.ui_margin + lensPadding; // Negative offset + lens padding

    this.drawTitleBar();
    this.addChild(this._titleBarSprite);
};

CY_Scene_File.prototype.drawTitleBar = function () {
    var bmp = this._titleBarSprite.bitmap;
    var w = bmp.width;
    var h = bmp.height;

    bmp.clear();

    // Draw title text centered
    bmp.fontFace = 'GameFont';
    bmp.fontSize = 24;
    bmp.textColor = CY_System.Colors.white;
    bmp.drawText(this.titleText(), 0, 8, w, h - 10, 'center');

    // Draw bottom border (2px, red #CC413C)
    bmp.fillRect(0, h - 2, w, 2, '#CC413C');
};

//-----------------------------------------------------------------------------
// Save List Window
//-----------------------------------------------------------------------------

CY_Scene_File.prototype.createSaveListWindow = function () {
    var offsets = this.getScreenOffsets();
    var lensPadding = this.getLensPadding();

    var width = 600;
    var x = Math.floor((Graphics.boxWidth - width) / 2);
    // Position below title bar (offsets.y is negative, lensPadding pushes down from top)
    var y = offsets.y + lensPadding + CY_Scene_MenuBase.TOP_BAR_HEIGHT + this.ui_margin * 2;
    // Height calculation: from current y to action bar position
    var bottomY = offsets.y + Graphics.height - lensPadding - CY_Scene_MenuBase.ACTION_BAR_HEIGHT;
    var height = bottomY - y - (this.ui_margin * 2);

    this._saveListWindow = new CY_Window_SaveList(x, y + this.ui_margin, width, height);
    this._saveListWindow.setHandler('ok', this.onSaveSlotOk.bind(this));
    this._saveListWindow.setHandler('cancel', this.popScene.bind(this));
    this.makeWindowTransparent(this._saveListWindow);
    this.addWindow(this._saveListWindow);
};

//-----------------------------------------------------------------------------
// Action Bar
//-----------------------------------------------------------------------------

CY_Scene_File.prototype.createActionBar = function () {
    var offsets = this.getScreenOffsets();
    var lensPadding = this.getLensPadding();
    var width = Graphics.width;
    var height = CY_Scene_MenuBase.ACTION_BAR_HEIGHT;
    // Position at bottom of full screen minus lens padding
    // offsets.y is negative (e.g., -52), Graphics.height is full height (e.g., 720)
    var y = 0 + Graphics.height - height - lensPadding - this.ui_margin * 2;

    this._actionBar = new CY_Window_ActionBar();
    this._actionBar.move(0, y, width, height);
    this.makeWindowTransparent(this._actionBar);
    this.updateActionBar();
    this.addWindow(this._actionBar);
};

CY_Scene_File.prototype.updateActionBar = function () {
    if (!this._actionBar) return;

    var actions = [
        { button: 'B', label: 'Close' },
        { button: 'X', label: 'Delete' },
        { button: 'A', label: 'Select' }
    ];

    this._actionBar.setActions(actions);
};

//-----------------------------------------------------------------------------
// Handlers
//-----------------------------------------------------------------------------

CY_Scene_File.prototype.onSaveSlotOk = function () {
    // Override in subclasses
    var saveId = this._saveListWindow.index() + 1;
    console.log('Selected save slot:', saveId);
    this._saveListWindow.activate();
};

CY_Scene_File.prototype.update = function () {
    CY_Scene_MenuBase.prototype.update.call(this);

    // Handle delete key
    if (Input.isTriggered('menu') && this._saveListWindow.active) {
        this.onDeleteSave();
    }
};

CY_Scene_File.prototype.onDeleteSave = function () {
    var saveId = this._saveListWindow.index() + 1;
    if (DataManager.isThisGameFile(saveId)) {
        SoundManager.playOk();
        DataManager.deleteGame(saveId);
        this._saveListWindow.refresh();
    } else {
        SoundManager.playBuzzer();
    }
};

//-----------------------------------------------------------------------------
// Resize
//-----------------------------------------------------------------------------

CY_Scene_File.prototype.resize = function () {
    CY_Scene_MenuBase.prototype.resize.call(this);

    // 1. Refresh Title Bar
    if (this._titleBarSprite) {
        this.removeChild(this._titleBarSprite);
        this.createTitleBar();
    }

    // 2. Refresh Save List
    if (this._saveListWindow) {
        // Need to fully recreate for metrics? Or move?
        // CY_Window_SaveList might rely on fixed width? 
        // Let's move and resize.
        var offsets = this.getScreenOffsets();
        var lensPadding = this.getLensPadding();

        var width = 600;
        var x = Math.floor((Graphics.boxWidth - width) / 2);
        var y = offsets.y + lensPadding + CY_Scene_MenuBase.TOP_BAR_HEIGHT + this.ui_margin * 2;
        var bottomY = offsets.y + Graphics.height - lensPadding - CY_Scene_MenuBase.ACTION_BAR_HEIGHT;
        var height = bottomY - y - (this.ui_margin * 2);

        this._saveListWindow.opacity = 0;
        this._saveListWindow.move(x, y + this.ui_margin, width, height);
        this._saveListWindow.refresh();
    }

    // 3. Refresh Action Bar
    if (this._actionBar) {
        var offsets = this.getScreenOffsets();
        var lensPadding = this.getLensPadding();
        var width = Graphics.width;
        var height = CY_Scene_MenuBase.ACTION_BAR_HEIGHT;
        var y = 0 + Graphics.height - height - lensPadding - this.ui_margin * 2;
        this._actionBar.move(0, y, width, height);
    }
};

//=============================================================================
// CY_Scene_Save
//=============================================================================

function CY_Scene_Save() {
    this.initialize.apply(this, arguments);
}

CY_Scene_Save.prototype = Object.create(CY_Scene_File.prototype);
CY_Scene_Save.prototype.constructor = CY_Scene_Save;

CY_Scene_Save.prototype.mode = function () {
    return 'save';
};

CY_Scene_Save.prototype.onSaveSlotOk = function () {
    var saveId = this._saveListWindow.index() + 1;
    $gameSystem.onBeforeSave();
    if (DataManager.saveGame(saveId)) {
        SoundManager.playSave();
        this.popScene();
    } else {
        SoundManager.playBuzzer();
    }
    this._saveListWindow.activate();
};


//=============================================================================
// CY_Scene_Load
//=============================================================================

function CY_Scene_Load() {
    this.initialize.apply(this, arguments);
}

CY_Scene_Load.prototype = Object.create(CY_Scene_File.prototype);
CY_Scene_Load.prototype.constructor = CY_Scene_Load;

CY_Scene_Load.prototype.mode = function () {
    return 'load';
};

CY_Scene_Load.prototype.onSaveSlotOk = function () {
    var saveId = this._saveListWindow.index() + 1;
    if (DataManager.isThisGameFile(saveId)) {
        if (DataManager.loadGame(saveId)) {
            SoundManager.playLoad();
            this.fadeOutAll();
            if ($gameSystem.versionId() !== $dataSystem.versionId) {
                $gamePlayer.reserveTransfer($gameMap.mapId(), $gamePlayer.x, $gamePlayer.y);
                $gamePlayer.requestMapReload();
            }

            // Use CY_Scene_Loading if available
            if (typeof CY_Scene_Loading !== 'undefined') {
                CY_Scene_Loading.prepare(Scene_Map);
                SceneManager.goto(CY_Scene_Loading);
            } else {
                SceneManager.goto(Scene_Map);
            }
        } else {
            SoundManager.playBuzzer();
        }
    } else {
        SoundManager.playBuzzer();
    }
    this._saveListWindow.activate();
};


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Scene_CharacterPick.js
//=============================================================================

/*:
 * @plugindesc Cyberpunk UI Mod - Character Selection Scene
 * @author Cyberpunk UI Mod
 *
 * @help
 * CY_Scene_CharacterPick - Scene for selecting a team of 3 characters.
 * Extends CY_Scene_MenuBase.
 *
 * Features:
 * - Left side character portrait
 * - Floating right panel with info (Stats/Class)
 * - Cyberpunk styling
 * - Bottom Action Window for selection
 */

//-----------------------------------------------------------------------------
// CY_Window_CharPickActions
//-----------------------------------------------------------------------------

function CY_Window_CharPickActions() {
    this.initialize.apply(this, arguments);
}

CY_Window_CharPickActions.prototype = Object.create(CY_Window_Selectable.prototype);
CY_Window_CharPickActions.prototype.constructor = CY_Window_CharPickActions;

CY_Window_CharPickActions.prototype.initialize = function (x, y, width, height) {
    this._commands = ['PREV', 'SELECT', 'NEXT'];
    CY_Window_Selectable.prototype.initialize.call(this, x, y, width, height);
    this.refresh();
    this.select(1); // Default to SELECT (middle)
    this.activate();
    this.setBackgroundType(2);
};

CY_Window_CharPickActions.prototype.maxCols = function () {
    return 3;
};

CY_Window_CharPickActions.prototype.maxItems = function () {
    return this._commands.length;
};

CY_Window_CharPickActions.prototype.itemHeight = function () {
    return this.height - this.standardPadding() * 2;
};

// Robust Navigation Handlers
CY_Window_CharPickActions.prototype.cursorRight = function (wrap) {
    if (this.maxItems() <= 1) return;
    this.select((this.index() + 1) % this.maxItems());
    SoundManager.playCursor();
};

CY_Window_CharPickActions.prototype.cursorLeft = function (wrap) {
    if (this.maxItems() <= 1) return;
    this.select((this.index() - 1 + this.maxItems()) % this.maxItems());
    SoundManager.playCursor();
};

CY_Window_CharPickActions.prototype.drawItem = function (index) {
    var rect = this.itemRect(index);
    var isSelected = (index === this.index());

    this.contents.fontSize = 22; // Slightly smaller to fit 3

    if (isSelected) {
        this.changeTextColor(CY_System.Colors.cyan || '#00FFFF');
    } else {
        this.changeTextColor(CY_System.Colors.white || '#FFFFFF');
    }

    // Vertically center
    var yOffset = (rect.height - this.contents.fontSize - this.standardPadding() * 2) / 2;
    this.drawText(this._commands[index], rect.x, rect.y + yOffset, rect.width, 'center');

    this.resetFontSettings();
};

CY_Window_CharPickActions.prototype.standardPadding = function () {
    return 6;
};


//-----------------------------------------------------------------------------
// Spriteset_CharPick
//-----------------------------------------------------------------------------

function Spriteset_CharPick() {
    this.initialize.apply(this, arguments);
}

Spriteset_CharPick.prototype = Object.create(Spriteset_Base.prototype);
Spriteset_CharPick.prototype.constructor = Spriteset_CharPick;

Spriteset_CharPick.prototype.createLowerLayer = function () {
    Spriteset_Base.prototype.createLowerLayer.call(this);
    this.createPictures();
};

Spriteset_CharPick.prototype.createPictures = function () {
    var width = Graphics.boxWidth;
    var height = Graphics.boxHeight;
    var x = (Graphics.width - width) / 2;
    var y = (Graphics.height - height) / 2;
    this._pictureContainer = new Sprite();
    this._pictureContainer.setFrame(x, y, width, height);
    for (var i = 1; i <= $gameScreen.maxPictures(); i++) {
        this._pictureContainer.addChild(new Sprite_Picture(i));
    }
    this.addChild(this._pictureContainer);
};

//-----------------------------------------------------------------------------
// CY_Scene_CharacterPick
//-----------------------------------------------------------------------------

function CY_Scene_CharacterPick() {
    this.initialize.apply(this, arguments);
}

CY_Scene_CharacterPick.prototype = Object.create(CY_Scene_MenuBase.prototype);
CY_Scene_CharacterPick.prototype.constructor = CY_Scene_CharacterPick;

CY_Scene_CharacterPick.prototype.ui_margin = 0;

//-----------------------------------------------------------------------------
// Initialization
//-----------------------------------------------------------------------------

CY_Scene_CharacterPick.prototype.initialize = function () {
    CY_Scene_MenuBase.prototype.initialize.call(this);
    this._characters = this.getCharacterData();
    this._currentIndex = 0;
    this._selectedRecruits = [];

    // --- Layout Scaling ---
    var w = Graphics.width;
    var h = Graphics.height;

    // Default reference resolution: 1920x1080
    // Trigger scaling if width < 1600 OR height < 800
    this._uiScale = 1.0;

    if (w < 1400 || h < 600) {
        // Calculate ratio
        // We want to scale down fairly aggressively if it's small (e.g. 1280x720)
        // 1280 / 1920 = 0.66
        var scaleW = w / 1400;
        var scaleH = h / 600;
        this._uiScale = Math.min(scaleW, scaleH);

        // Ensure it doesn't get too tiny or weird
        this._uiScale = Math.max(0.6, this._uiScale);
    }
};

CY_Scene_CharacterPick.prototype.getCharacterData = function () {
    return [
        {
            name: "Chaos Croc", id: 1, image: "FCroc Right", classes: "Program / Robotic / Tank",
            stats: { HP: 600, EN: 150, ATK: 5, DEF: 3, HEAL: 2, SDEF: 4, ENA: 3, LUCK: 3 }
        },
        // {
        //     name: "Spine Boy", image: "spineboy-pro", spine: "spineboy-pro", anim: "idle",
        //     classes: "Mascot / Test / Hero",
        //     stats: { HP: 400, EN: 120, ATK: 2, DEF: 1, HEAL: 4, SDEF: 2, ENA: 3, LUCK: 2 }
        // },
        // {
        //     name: "Seele", image: "seele", spine: "seele", anim: "animation",
        //     classes: "Alter / Dark / Evil",
        //     stats: { HP: 600, EN: 250, ATK: 6, DEF: 4, HEAL: 2, SDEF: 4, ENA: 2, LUCK: 2 }
        // },
        // {
        //     name: "kapara", image: "kapara", spine: "kapara", anim: "OP_iya",
        //     classes: "Alter / Dark / Evil",
        //     stats: { HP: 600, EN: 250, ATK: 6, DEF: 4, HEAL: 2, SDEF: 4, ENA: 2, LUCK: 2 }
        // },
        {
            name: "Tails-Ko", id: 2, image: "Tails Right", classes: "Tools / Organic / Support",
            stats: { HP: 500, EN: 50, ATK: 2, DEF: 2, HEAL: 4, SDEF: 5, ENA: 7, LUCK: 10 }
        },
        {
            name: "Crisis", id: 3, image: "Crisis Right", classes: "Program / Robotic / Burst",
            stats: { HP: 450, EN: 100, ATK: 6, DEF: 3, HEAL: 3, SDEF: 4, ENA: 5, LUCK: 6 }
        },
        {
            name: "Q-Bee", id: 4, image: "Bee Right", classes: "Magic / Organic / Burst",
            stats: { HP: 500, EN: 100, ATK: 3, DEF: 3, HEAL: 3, SDEF: 2, ENA: 6, LUCK: 4 }
        },
        {
            name: "Makato", id: 5, image: "Makoto Right", classes: "Magic / Organic / Burst",
            stats: { HP: 500, EN: 100, ATK: 5, DEF: 1, HEAL: 1, SDEF: 2, ENA: 4, LUCK: 2 }
        },
        {
            name: "Shantae", id: 6, image: "Shantae Right", classes: "Magic / Organic / Support",
            stats: { HP: 550, EN: 150, ATK: 2, DEF: 2, HEAL: 6, SDEF: 5, ENA: 5, LUCK: 7 }
        },
        {
            name: "Zetta Zepto", id: 7, image: "Zetta Right", classes: "Tools / Organic / Support",
            stats: { HP: 550, EN: 100, ATK: 2, DEF: 2, HEAL: 1, SDEF: 5, ENA: 8, LUCK: 8 }
        },
        {
            name: "Roxi", id: 8, image: "Roxi Right", classes: "Magic / Organic / Support",
            stats: { HP: 650, EN: 50, ATK: 3, DEF: 3, HEAL: 3, SDEF: 1, ENA: 8, LUCK: 4 }
        },
        {
            name: "R.D.", id: 9, image: "Dash Right", classes: "Magic / Organic / Burst",
            stats: { HP: 350, EN: 50, ATK: 3, DEF: 4, HEAL: 5, SDEF: 5, ENA: 7, LUCK: 2 }
        },
        {
            name: "D.D.", id: 10, image: "DD Right", classes: "Magic / Organic / Support",
            stats: { HP: 600, EN: 100, ATK: 2, DEF: 3, HEAL: 10, SDEF: 5, ENA: 7, LUCK: 7 }
        }
    ];
};

//-----------------------------------------------------------------------------
// Scene Creation
//-----------------------------------------------------------------------------

CY_Scene_CharacterPick.prototype.create = function () {
    CY_Scene_MenuBase.prototype.create.call(this);
    this.createSpriteset();
    this.createTitleBar();
    this.createDecorations(); // New Bottom Left Gizmo
    this.createTeamList();
    this.createCharacterSprite();
    this.createRightPanel();
    this.createCommandWindow();

    this.refreshInfo();
};

CY_Scene_CharacterPick.prototype.resize = function () {
    CY_Scene_MenuBase.prototype.resize.call(this);

    // 1. Re-calc Scale
    var w = Graphics.width;
    var h = Graphics.height;
    this._uiScale = 1.0;
    if (w < 1400 || h < 600) {
        var scaleW = w / 1400;
        var scaleH = h / 600;
        this._uiScale = Math.min(scaleW, scaleH);
        this._uiScale = Math.max(0.6, this._uiScale);
    }

    // 2. Refresh Decorations
    if (this._decorationContainer) {
        this.removeChild(this._decorationContainer);
        this.createDecorations();
    }

    // 3. Refresh TitleBar
    if (this._titleBarSprite) {
        this.removeChild(this._titleBarSprite);
        this.createTitleBar();
    }

    // 4. Refresh TeamList
    if (this._teamListContainer) {
        this.removeChild(this._teamListContainer);
        this.createTeamList();
    }

    // 5. Refresh Character Sprite / Spine Area
    // Need to clean up old sprites first
    if (this._characterSprite) this.removeChild(this._characterSprite);
    if (this._spineAvatar) this.removeChild(this._spineAvatar);
    this.createCharacterSprite();

    // 6. Refresh Right Panel
    if (this._infoContainer) {
        this.removeChild(this._infoContainer);
        this.createRightPanel();
    }

    // 7. Re-position Command Window (destroy and recreate to ensure metrics)
    if (this._commandWindow) {
        // Remove old
        this._windowLayer.removeChild(this._commandWindow);
        this._commandWindow = null;
        this.createCommandWindow();
        this._commandWindow.select(1); // Restore selection if you want, but default is OK
    }

    // 8. Refresh Content
    this.refreshInfo();
};

CY_Scene_CharacterPick.prototype.createDecorations = function () {
    this._decorationContainer = new PIXI.Container();
    this._decorationContainer.scale.set(this._uiScale);

    this._decorationContainer.x = 40 * this._uiScale;
    this._decorationContainer.y = Graphics.height - (100 * this._uiScale); // Scale margin too

    this.addChild(this._decorationContainer);

    // --- Logo (M shape) ---
    var logo = new PIXI.Graphics();
    logo.lineStyle(2, 0x882222); // Reddish

    // Draw M-like shape with lines
    // Left Triangle
    logo.moveTo(0, 80);
    logo.lineTo(30, 20);
    logo.lineTo(60, 80);
    logo.lineTo(0, 80);

    // Right Triangle (Intersecting)
    logo.moveTo(30, 80);
    logo.lineTo(60, 20);
    logo.lineTo(90, 80);
    logo.lineTo(30, 80);

    // Inner lines (Decoration)
    logo.moveTo(15, 50); logo.lineTo(45, 50);
    logo.moveTo(45, 50); logo.lineTo(75, 50);

    this._decorationContainer.addChild(logo);

    // --- Text ---
    var style = {
        fontFamily: "GameFont",
        fontSize: 14,
        fill: 0x882222,
        align: "left",
        lineHeight: 18
    };

    var text = new PIXI.Text("Project Egg\nBattlers\nDatabase", style);
    text.x = 100;
    text.y = 20;
    this._decorationContainer.addChild(text);
};

CY_Scene_CharacterPick.prototype.createSpriteset = function () {
    this._spriteset = new Spriteset_Base();
    // Manually add picture container since Spriteset_Base doesn't have it by default in all versions
    this._spriteset.createPictures = function () {
        var width = Graphics.boxWidth;
        var height = Graphics.boxHeight;
        var x = (Graphics.width - width) / 2;
        var y = (Graphics.height - height) / 2;
        this._pictureContainer = new Sprite();
        this._pictureContainer.setFrame(x, y, width, height);
        for (var i = 1; i <= $gameScreen.maxPictures(); i++) {
            this._pictureContainer.addChild(new Sprite_Picture(i));
        }
        this.addChild(this._pictureContainer);
    };
    this._spriteset.createPictures();

    // Z-index: Behind UI
    this.addChildAt(this._spriteset, 0);
};

//-----------------------------------------------------------------------------
// Title Bar (from CY_Scene_File)
//-----------------------------------------------------------------------------

CY_Scene_CharacterPick.prototype.update = function () {
    CY_Scene_MenuBase.prototype.update.call(this);

    // Update Spine Avatar
    if (this._spineAvatar) {
        this._spineAvatar.update();
    }

    // Update Game Screen (Pictures, Shake, Flash, etc)
    $gameScreen.update();
    if (this._spriteset) {
        this._spriteset.update();
    }
};

CY_Scene_CharacterPick.prototype.createTitleBar = function () {
    var offsets = this.getScreenOffsets();
    var lensPadding = this.getLensPadding();

    // Title bar sprite - needs negative offset to reach screen edge (scene is positioned at box area)
    this._titleBarSprite = new Sprite();
    this._titleBarSprite.bitmap = new Bitmap(Graphics.width, CY_Scene_MenuBase.TOP_BAR_HEIGHT);
    this._titleBarSprite.x = 0; // offsets.x; // Negative offset to reach left screen edge
    this._titleBarSprite.y = offsets.y + this.ui_margin + lensPadding; // Negative offset + lens padding

    this.drawTitleBar();
    this.addChild(this._titleBarSprite);
};

CY_Scene_CharacterPick.prototype.drawTitleBar = function () {
    var bmp = this._titleBarSprite.bitmap;
    var w = bmp.width;
    var h = bmp.height;

    bmp.clear();

    // Draw title text centered
    bmp.fontFace = 'GameFont';
    bmp.fontSize = 24 * this._uiScale;
    bmp.textColor = CY_System.Colors.white;
    bmp.drawText("RECRUIT TEAM", 0, 8, w, h - 10, 'center');

    // Draw bottom border (2px, red #CC413C)
    bmp.fillRect(0, h - 2, w, 2, '#CC413C');
};


//-----------------------------------------------------------------------------
// Team List (Left Side)
//-----------------------------------------------------------------------------

CY_Scene_CharacterPick.prototype.createTeamList = function () {
    var titleH = CY_Scene_MenuBase.TOP_BAR_HEIGHT;
    this._teamListContainer = new PIXI.Container();

    // Base position
    var baseX = 40;
    var baseY = titleH + 20;

    this._teamListContainer.x = baseX * this._uiScale;
    this._teamListContainer.y = baseY; // Keep Y relative to top bar mostly

    // Scale the entire container
    // But wait, if we scale the container, the text inside scales too, which is what we want.
    this._teamListContainer.scale.set(this._uiScale);

    this.addChild(this._teamListContainer);

    this.refreshTeamList();
};

CY_Scene_CharacterPick.prototype.refreshTeamList = function () {
    this._teamListContainer.removeChildren();

    // "TEAM" Header
    var headerStyle = {
        fontFamily: "GameFont",
        fontSize: 24 * this._uiScale,
        fill: 0xFF5555, // Light red
        align: "center"
    };
    var header = new PIXI.Text("TEAM", headerStyle);
    header.x = 0;
    header.y = 0;
    this._teamListContainer.addChild(header);

    // Slots
    var startY = 40;
    var slotHeight = 140; // Total height per slot including footer

    for (let i = 0; i < 3; i++) {
        var char = this._selectedRecruits[i];
        var y = startY + (i * (slotHeight + 10));

        // --- Dimensions ---
        var boxW = 100;
        var boxH = 100;
        var footerH = 24;
        var cutSize = 16;

        // --- Group ---
        var slotGroup = new PIXI.Container();
        slotGroup.y = y;
        this._teamListContainer.addChild(slotGroup);

        // --- 1. Main Frame (Image Area) ---
        var frame = new PIXI.Graphics();
        frame.lineStyle(2, 0x842624); // Red Border
        // If empty, just border. If full, transparent or bg?
        frame.beginFill(0x000000, 0.3); // Dark background
        frame.drawRect(0, 0, boxW, boxH);
        frame.endFill();
        slotGroup.addChild(frame);

        // --- 2. Thumbnail ---
        if (char) {
            var thumb = new Sprite();
            thumb.bitmap = ImageManager.loadPicture(char.image);

            // Mask
            var mask = new PIXI.Graphics();
            mask.beginFill(0xFFFFFF);
            mask.drawRect(0, 0, boxW, boxH);
            mask.endFill();

            // Important: Add mask to container
            slotGroup.addChild(mask);
            thumb.mask = mask;

            // Scale thumb to fill box
            thumb.scale.set(0.4, 0.4);
            // Center crop simulation
            thumb.anchor.set(0.5, 0);
            thumb.x = boxW / 2;

            slotGroup.addChild(thumb);
        }

        // --- 3. Footer (Name Tag) ---
        var footerY = boxH + 4; // Small gap or attached? User said "bottom padding... that's about 24px" implies attached.
        // Looking at ref image, it looks like a separate block below the image.
        // "Add a small padding under each batter card... line border on both the rectangle and the bottom padding"

        var footer = new PIXI.Graphics();
        footer.lineStyle(2, 0x842624); // Red Border
        footer.beginFill(0x842624, 0.2); // Semi-transparent red fill

        // Draw polygon with cut corner
        // Top-Left -> Top-Right -> Bottom-Right(Cut start) -> Bottom-Right(Cut end) -> Bottom-Left
        footer.drawPolygon([
            0, boxH,
            boxW, boxH,
            boxW, boxH + footerH - cutSize,
            boxW - cutSize, boxH + footerH,
            0, boxH + footerH
        ]);
        footer.endFill();
        slotGroup.addChild(footer);

        // --- 4. Frame Re-draw (to ensure border is on top) ---
        // Actually the footer is attached visually.

        // --- 5. Name Text ---
        if (char) {
            var nameStyle = {
                fontFamily: "GameFont",
                fontSize: 12,
                fill: 0xFFFFFF,
                align: "center"
            };
            var nameTxt = new PIXI.Text(char.name.toUpperCase(), nameStyle);
            nameTxt.anchor.set(0, 0.5); // Left align
            nameTxt.x = 4;
            nameTxt.y = boxH + (footerH / 2);
            slotGroup.addChild(nameTxt);

            // "CC+" or icon on right? (Optional based on ref, but Name is critical)
        } else {
            // Empty slot text? "EMPTY"?
            var emptyStyle = { fontFamily: "GameFont", fontSize: 10, fill: 0x666666 };
            var emptyTxt = new PIXI.Text("VACANT", emptyStyle);
            emptyTxt.anchor.set(0.5, 0.5);
            emptyTxt.x = boxW / 2;
            emptyTxt.y = boxH / 2;
            slotGroup.addChild(emptyTxt);
        }
    }
};

//-----------------------------------------------------------------------------
// Character Sprite (Left Center)
//-----------------------------------------------------------------------------

//-----------------------------------------------------------------------------
// CY_SpineAvatar
//-----------------------------------------------------------------------------

function CY_SpineAvatar() {
    this.initialize.apply(this, arguments);
}

CY_SpineAvatar.prototype = Object.create(PIXI.Container.prototype);
CY_SpineAvatar.prototype.constructor = CY_SpineAvatar;

CY_SpineAvatar.prototype.initialize = function () {
    PIXI.Container.call(this);
    this._spine = null;
};

CY_SpineAvatar.prototype.setSpine = function (key, anim, maxWidth, maxHeight) {
    // 1. cleanup
    if (this._spine) {
        this.removeChild(this._spine);
        this._spine = null;
    }

    // 2. validate data
    if (!window.Makonet || !Makonet.MpiShowSpine || !Makonet.MpiShowSpine.spineData) {
        return false;
    }

    var data = Makonet.MpiShowSpine.spineData[key];
    if (!data) return false;

    try {
        // 3. Raw Create
        this._spine = new PIXI.spine.Spine(data);
        this.addChild(this._spine);

        // 4. Skin Logic (Force a refresh of slots)
        if (this._spine.spineData.skins.length > 1) {
            // Often 'default' is 0. Try 1 if exists, or just use what we have.
            // MpiShowSpine uses skins[1] if > 1.
            var skin = this._spine.spineData.skins[1];
            this._spine.skeleton.setSkin(skin);
            this._spine.skeleton.setSlotsToSetupPose();
        }

        // 5. Animation
        if (anim) {
            // Basic existence check
            var hasAnim = this._spine.spineData.animations.some(function (a) { return a.name === anim; });
            if (hasAnim) {
                this._spine.state.setAnimation(0, anim, true);
            } else {
                // Fallback
                console.warn("Anim " + anim + " not found in " + key);
                // try 'idle'
                this._spine.state.setAnimation(0, 'idle', true);
            }
        }

        // 6. Scale / Fit
        if (maxWidth && maxHeight) {
            // We need local bounds. PIXI Spine bounds can be empty if not updated.
            // Force a small update to calc bounds?
            this._spine.update(0);
            var b = this._spine.getLocalBounds();
            var w = b.width;
            var h = b.height;

            // Fallbacks if bounds failed
            if (w === 0 || h === 0) {
                w = data.width || 400;
                h = data.height || 400;
            }

            // Calculate scale
            var sX = maxWidth / w;
            var sY = maxHeight / h;
            var scale = Math.min(sX, sY); // Contain

            if (scale > 1.5) scale = 1.5; // Cap
            this._spine.scale.set(scale);
        }

        return true;

    } catch (e) {
        console.error("CY_SpineAvatar Error:", e);
        return false;
    }
};

CY_SpineAvatar.prototype.update = function () {
    if (this._spine) {
        // Reduced delta to 0.008 (approx 1/120) to slow down animation as requested.
        this._spine.update(0.008);
    }
};


CY_Scene_CharacterPick.prototype.createCharacterSprite = function () {
    // 1. Calculate Available Area
    var topBarBottom = CY_Scene_MenuBase.TOP_BAR_HEIGHT + 20;

    var margin = 40 * this._uiScale;
    var teamListW = 100 * this._uiScale; // approximate width of the list visual
    var teamListRight = margin + teamListW + margin;

    var panelW = 450 * this._uiScale;
    var rightPanelX = Graphics.width - panelW - margin;

    this._charArea = {
        x: teamListRight,
        y: topBarBottom,
        w: rightPanelX - teamListRight,
        h: Graphics.height - topBarBottom
    };

    // 2. Static Image Sprite
    this._characterSprite = new Sprite();
    this._characterSprite.anchor.x = 0.5;
    this._characterSprite.anchor.y = 1.0;
    this._characterSprite.x = this._charArea.x + (this._charArea.w / 2);
    this._characterSprite.y = Graphics.height;
    this.addChild(this._characterSprite);

    // 3. Spine Avatar Container
    this._spineAvatar = new CY_SpineAvatar();
    this._spineAvatar.x = this._charArea.x + (this._charArea.w / 2);
    this._spineAvatar.y = Graphics.height;
    this.addChild(this._spineAvatar);
};

//-----------------------------------------------------------------------------
// Right Info Panel
//-----------------------------------------------------------------------------

CY_Scene_CharacterPick.prototype.createRightPanel = function () {
    // Base dimensions
    var basePanelW = 450;
    var panelW = basePanelW * this._uiScale;

    var panelH = Graphics.height * 0.7; // Height relative to screen is fine
    // x = Width - panelW - margin
    var margin = 40 * this._uiScale;

    var x = Graphics.width - panelW - margin;
    var y = (Graphics.height - panelH) / 2 + 20;

    this._infoContainer = new PIXI.Container();
    this._infoContainer.x = x;
    this._infoContainer.y = y;

    // Scale internal contents? 
    // If we just scale the container, we might distort borders if not careful, 
    // but here we are drawing logical sizes.
    // Let's draw using the 'panelW' we calculated, but scale the text?
    // Actually, simpler to just set .scale on container for content, 
    // BUT we want the panel to fill the calculated W.

    // Strategy: Pass the scaled width to drawing logic.
    // Text scale: The text sizes are hardcoded (size 14, 40, etc).
    // We should probably scale the container to keep text proportional.

    // Let's create content as if it is 450px wide, and scale the container down.
    this._infoContainer.scale.set(this._uiScale);

    // Re-calculate X/Y because of scale
    // If container is scaled, its visual width is internalWidth * scale.
    // We want visual width to be panelW.
    // So internalWidth should be basePanelW (450).
    // so x position should be:
    // x = Graphics.width - (basePanelW * scale) - (40 * scale)

    this._infoContainer.x = Graphics.width - (basePanelW * this._uiScale) - (40 * this._uiScale);
    // Y needs to center based on scaled height?
    // Visual Height = panelH_logical * scale
    // panelH_logical = (Graphics.height * 0.7) / scale ? 
    // No, simpler: Let's determine the visual height we want (70% of screen).
    // So internal height must be screenHeight * 0.7 / scale.

    var visualH = Graphics.height * 0.7;
    var internalH = visualH / this._uiScale;

    this._infoContainer.y = (Graphics.height - visualH) / 2 + 20;

    this.addChild(this._infoContainer);

    // Pass these to drawing (internal coordinates)
    this.drawRightPanelBg(basePanelW, internalH); // Refactored drawing
};

CY_Scene_CharacterPick.prototype.drawRightPanelBg = function (w, h) {
    // 1. Panel Background
    this._panelBg = new PIXI.Graphics();

    var bgColor = parseInt("0E0E18", 16);
    var redBorder = parseInt("441618", 16);

    this._panelBg.beginFill(bgColor, 0.95);
    this._panelBg.lineStyle(1, 0xFF0000, 0.3);

    this._panelBg.drawPolygon([
        0, 0,
        w, 0,
        w, h - 12,
        w - 12, h,
        0, h,
        0, 0
    ]);
    this._panelBg.endFill();

    // Draw Thick Left Stripe (24px)
    this._panelBg.lineStyle(0);
    this._panelBg.beginFill(redBorder);
    this._panelBg.drawRect(0, 0, 24, h);
    this._panelBg.endFill();

    this._infoContainer.addChild(this._panelBg);

    // 2. Text Elements Container
    this._textContainer = new PIXI.Container();
    this._textContainer.x = 34;
    this._infoContainer.addChild(this._textContainer);
};

//-----------------------------------------------------------------------------
// Command Window
//-----------------------------------------------------------------------------

CY_Scene_CharacterPick.prototype.createCommandWindow = function () {
    var baseW = 460;
    var baseH = 80;

    // Scale size
    var w = Math.max(350, baseW * this._uiScale);
    var h = Math.max(60, baseH * this._uiScale);

    var margin = 40; // * this._uiScale;
    var x = Graphics.width - w - margin;
    var y = Graphics.height - h - 20; // 20 fixed margin or scaled?

    // Create window
    this._commandWindow = new CY_Window_CharPickActions(x, y, w, h);

    this._commandWindow.setHandler('ok', this.onCommandOk.bind(this));
    this._commandWindow.setHandler('cancel', this.onCancel.bind(this));

    this._commandWindow.activate();
    this.addWindow(this._commandWindow);
};

CY_Scene_CharacterPick.prototype.onCommandOk = function () {
    var index = this._commandWindow.index();
    if (index === 0) {
        // PREV
        this.onPrev();
    } else if (index === 1) {
        // SELECT
        this.onSelect();
    } else {
        // NEXT
        this.onNext();
    }
};

CY_Scene_CharacterPick.prototype.onCancel = function () {
    SceneManager.goto(Scene_Title);
};

CY_Scene_CharacterPick.prototype.onPrev = function () {
    this._currentIndex = (this._currentIndex - 1 + this._characters.length) % this._characters.length;
    this.refreshInfo();
    this._commandWindow.activate();
};

CY_Scene_CharacterPick.prototype.onNext = function () {
    this._currentIndex = (this._currentIndex + 1) % this._characters.length;
    this.refreshInfo();
    this._commandWindow.activate();
};

CY_Scene_CharacterPick.prototype.onSelect = function () {
    var char = this._characters[this._currentIndex];

    // Check if already selected?
    if (this._selectedRecruits.indexOf(char) >= 0) {
        SoundManager.playBuzzer();
        this._commandWindow.activate();
        return;
    }

    SoundManager.playOk();
    this._selectedRecruits.push(char);
    this.refreshTeamList();

    if (this._selectedRecruits.length >= 3) {
        // Done
        DataManager.setupNewGame();

        // Add selected actors to party
        $gameParty._actors = []; // Clear default start party
        for (var i = 0; i < this._selectedRecruits.length; i++) {
            var char = this._selectedRecruits[i];
            // If ID is defined in data use it, else default to i+1 or log error
            var id = char.id || (i + 1);
            $gameParty.addActor(id);
        }

        // SceneManager.goto(Scene_Map);
        SceneManager.goto(CY_Scene_Dialog);
    } else {
        this.onNext();
    }
};

//-----------------------------------------------------------------------------
// Content Refresh
//-----------------------------------------------------------------------------

// Helper methods to find Spine Data
CY_Scene_CharacterPick.prototype.checkSpineData = function (char) {
    // Deprecated / Unused wrapper for safety
    return null;
};

CY_Scene_CharacterPick.prototype.setSpine = function (spineData, preferredAnim) {
    // Deprecated / Unused wrapper
};

CY_Scene_CharacterPick.prototype.refreshInfo = function () {
    var char = this._characters[this._currentIndex];

    // 0. Update Debug Border (Ensure it exists for visibility check)
    // if (!this._debugRect) {
    //     this._debugRect = new PIXI.Graphics();
    //     this.addChild(this._debugRect);
    // }
    // this._debugRect.clear();
    // this._debugRect.lineStyle(2, 0x00FF00, 1);
    // this._debugRect.drawRect(this._charArea.x, this._charArea.y, this._charArea.w, this._charArea.h);


    // --- SPINE INTEGRATION ---
    var spineKey = char.spine;

    // Auto-map if not explicit? (Optional, based on user request for "raw use")
    if (!spineKey && char.image === "spineboy-pro") spineKey = "spineboy-pro";

    var spineSuccess = false;

    if (spineKey) {
        console.log("Attempting Spine: " + spineKey + " anim: " + char.anim);
        spineSuccess = this._spineAvatar.setSpine(spineKey, char.anim || 'idle', this._charArea.w, this._charArea.h);
    } else {
        // Clear if no spine requested
        this._spineAvatar.setSpine(null);
    }

    if (spineSuccess) {
        this._characterSprite.visible = false;
        this._spineAvatar.visible = true;
    } else {
        this._spineAvatar.visible = false;
        this._characterSprite.visible = true;

        // 1. Update Image & Scale (Original Logic)
        this._characterSprite.bitmap = ImageManager.loadPicture(char.image);

        this._characterSprite.bitmap.addLoadListener(() => {
            var w = this._characterSprite.bitmap.width;
            var h = this._characterSprite.bitmap.height;
            var maxW = this._charArea.w;
            var maxH = this._charArea.h;
            var scale = Math.min(maxW / w, maxH / h);
            this._characterSprite.scale.set(scale, scale);
        });
    }

    // 2. Clear Old Text
    this._textContainer.removeChildren();

    var panelW = 450 - 34; // adjusted width
    var y = 30;

    // Header
    this.addText("ALIAS", 0, y, 14, 0x882222);
    y += 20;
    this.addText(char.name.toUpperCase(), 0, y, 40, 0xFFE600); // Yellow
    y += 50;

    this.addText("CLASS_DATA", 0, y, 14, 0x882222);
    y += 20;
    this.addText(char.classes, 0, y, 20, 0x55CCFF); // Cyan
    y += 40;

    // Attributes Divider
    var divY = y;
    var gfx = new PIXI.Graphics();
    gfx.lineStyle(1, 0x441618);
    gfx.moveTo(0, divY);
    gfx.lineTo(panelW - 20, divY);
    this._textContainer.addChild(gfx);
    y += 20;

    // Stats List
    var stats = char.stats;
    var statOrder = ["HP", "EN", "ATK", "DEF", "HEAL", "SDEF", "ENA", "LUCK"];

    statOrder.forEach((key) => {
        var val = stats[key];
        var isBar = (key !== "HP" && key !== "EN");
        this.addStatRow(key, val, 0, y, isBar);
        y += 32;
    });

    // Backstory Section
    y += 10;

    // Separator
    var divY2 = y;
    var gfx2 = new PIXI.Graphics();
    gfx2.lineStyle(1, 0x441618);
    gfx2.moveTo(0, divY2);
    gfx2.lineTo(panelW - 20, divY2);
    this._textContainer.addChild(gfx2);

    y += 20;

    // Backstory Title
    this.addText("BACKSTORY", 0, y, 14, 0x882222);
    y += 24;

    // Backstory Text
    var backstory = "A former corporate netrunner who went rogue after the Silicon V crash. Specializes in rapid ICE breaking and combat support protocols.";

    var styleDesc = {
        fontFamily: "GameFont",
        fontSize: 16,
        fill: 0x55CCFF,
        align: "left",
        wordWrap: true,
        wordWrapWidth: panelW - 40
    };
    var desc = new PIXI.Text(backstory, styleDesc);
    desc.x = 0;
    desc.y = y;
    this._textContainer.addChild(desc);
};

CY_Scene_CharacterPick.prototype.addText = function (text, x, y, size, color) {
    var style = {
        fontFamily: "GameFont",
        fontSize: size,
        fill: color,
        align: "left"
    };
    var sprite = new PIXI.Text(text, style);
    sprite.x = x;
    sprite.y = y;
    this._textContainer.addChild(sprite);
};

CY_Scene_CharacterPick.prototype.addStatRow = function (label, value, x, y, isBar) {
    // Label
    var styleLab = { fontFamily: "GameFont", fontSize: 20, fill: 0xFFE600 }; // Yellow labels
    var txtLab = new PIXI.Text(label, styleLab);
    txtLab.x = x;
    txtLab.y = y;
    this._textContainer.addChild(txtLab);

    var valX = x + 100;

    if (isBar) {
        // Draw Step Bar (0-10)
        var maxSteps = 10;
        var stepW = 18;
        var stepH = 12;
        var gap = 4;

        var g = new PIXI.Graphics();

        for (var i = 0; i < maxSteps; i++) {
            var bx = valX + (i * (stepW + gap));
            // Color logic
            // 0-3: Red, 4-6: Orange/Yellow, 7-10: Green
            var color = 0x555555; // Empty
            var alpha = 0.3;

            if (i < value) {
                alpha = 1.0;
                if (i < 3) color = 0xFF4444;       // Low
                else if (i < 6) color = 0xFFAA00; // Med
                else color = 0x44FF44;            // High
            }

            // Draw Oval/Skewed Rect
            g.beginFill(color, alpha);
            // Skewed rect effect
            g.drawPolygon([
                bx + 3, y + 6,
                bx + stepW + 3, y + 6,
                bx + stepW, y + 6 + stepH,
                bx, y + 6 + stepH
            ]);
            g.endFill();

            // Outline
            g.lineStyle(1, color, 0.8);
            g.drawPolygon([
                bx + 3, y + 6,
                bx + stepW + 3, y + 6,
                bx + stepW, y + 6 + stepH,
                bx, y + 6 + stepH
            ]);
            g.lineStyle(0);
        }

        this._textContainer.addChild(g);

    } else {
        // Number Value (HP/EN)
        // Style like image: Outline text? Or just styled number
        var styleVal = {
            fontFamily: "GameFont",
            fontSize: 22,
            fill: (label === "HP" ? 0x44FF44 : 0x55CCFF), // Green for HP, Cyan for EN
            stroke: '#000000',
            strokeThickness: 3
        };
        var txtVal = new PIXI.Text(value, styleVal);
        txtVal.x = valX;
        txtVal.y = y;
        this._textContainer.addChild(txtVal);
    }
};


//-----------------------------------------------------------------------------

/*:
 * @plugindesc Custom Dialog Scene for CY_UI
 * @author Antigravity
 */

(function () {
    //-----------------------------------------------------------------------------
    // CY_Scene_Dialog
    //-----------------------------------------------------------------------------

    function CY_Scene_Dialog() {
        this.initialize.apply(this, arguments);
    }

    CY_Scene_Dialog.prototype = Object.create(Scene_Map.prototype);
    CY_Scene_Dialog.prototype.constructor = CY_Scene_Dialog;

    // Attach to window so it's accessible
    window.CY_Scene_Dialog = CY_Scene_Dialog;

    CY_Scene_Dialog.prototype.initialize = function () {
        Scene_Map.prototype.initialize.call(this);
        this._dialogStarted = false;
        this._sceneEnded = false;
        this._waitTimer = 0;
    };

    CY_Scene_Dialog.prototype.create = function () {
        // Force Load Map 003 (Dialog Map)
        $gamePlayer.reserveTransfer(3, 8, 6, 2, 0);
        this._transfer = true;

        Scene_Map.prototype.create.call(this);
    };

    CY_Scene_Dialog.prototype.createMessageWindow = function () {
        this._messageWindow = new CY_Window_DialogMessage();
        this.addWindow(this._messageWindow);
        this._messageWindow.subWindows().forEach(function (window) {
            this.addWindow(window);
        }, this);
    };

    CY_Scene_Dialog.prototype.update = function () {
        Scene_Map.prototype.update.call(this);

        // Transition Logic
        if (this.isActive() && this._mapLoaded && !$gamePlayer.isTransferring()) {

            // Wait a bit before checking events to allow autorun to start
            if (this._waitTimer < 60) {
                this._waitTimer++;
                return;
            }

            if ($gameMap.isEventRunning()) {
                this._dialogStarted = true;
            } else {
                // If we started dialogs and now they are finished
                if (this._dialogStarted && !this._sceneEnded) {
                    this._sceneEnded = true;
                    // Provide a small delay before transition
                    this.startFadeOut(this.fadeSpeed(), false);
                    setTimeout(() => {
                        SceneManager.goto(CY_Scene_Lobby);
                    }, 500);
                }
                // Fallback: If no event started after considerable time (e.g. 2 sec), maybe map is empty?
                else if (!this._dialogStarted && this._waitTimer > 120) {
                    // Just go to lobby? Or wait indefinitely?
                    // I'll assume map 3 has autorun.
                }
            }
        }
    };

    //-----------------------------------------------------------------------------
    // CY_Window_DialogMessage
    //-----------------------------------------------------------------------------

    function CY_Window_DialogMessage() {
        this.initialize.apply(this, arguments);
    }

    window.CY_Window_DialogMessage = CY_Window_DialogMessage;

    CY_Window_DialogMessage.prototype = Object.create(Window_Message.prototype);
    CY_Window_DialogMessage.prototype.constructor = CY_Window_DialogMessage;

    CY_Window_DialogMessage.prototype.initialize = function () {
        Window_Message.prototype.initialize.call(this);
        this.opacity = 0; // Hide default window frame/bg
        this._isCustomBack = true; // Flag for debugging
        this.createCustomUI();
    };

    CY_Window_DialogMessage.prototype.windowWidth = function () {
        return Graphics.boxWidth;
    };

    CY_Window_DialogMessage.prototype.windowHeight = function () {
        return 220; // Taller for cinematic feel
    };

    CY_Window_DialogMessage.prototype.updatePlacement = function () {
        this.x = 0;
        this.y = Graphics.boxHeight - this.windowHeight();
        if (this._goldWindow) {
            this._goldWindow.y = this.y > 0 ? 0 : Graphics.boxHeight - this._goldWindow.height;
        }
    };

    CY_Window_DialogMessage.prototype.createCustomUI = function () {
        this._uiContainer = new PIXI.Container();
        // Insert behind text content (which is in this.contents/this._windowContentsSprite usually)
        // Window_Base adds children: _windowBackSprite, _windowFrameSprite, _windowContentsSprite...
        // We want this UI to be the background.
        this.addChildAt(this._uiContainer, 0);

        // 1. Sleek Background (Gradient-like)
        var bg = new PIXI.Graphics();
        var w = this.windowWidth();
        var h = this.windowHeight();

        // Main dark bar
        bg.beginFill(0x0a0a12, 0.95);
        bg.drawRect(0, 40, w, h - 40);
        bg.endFill();

        // Top Decor Line
        bg.lineStyle(2, 0x44CEF6, 1);
        bg.moveTo(0, 40);
        bg.lineTo(w, 40);

        // Left accent blocks
        bg.lineStyle(0);
        bg.beginFill(0x44CEF6, 0.8);
        bg.drawRect(0, 36, 100, 4);
        bg.drawRect(0, 40, 4, h - 40);
        bg.endFill();

        this._uiContainer.addChild(bg);

        // 2. Buttons (Visual Only)
        this.createButton("LOG", 40, 0);
        this.createButton("AUTO", 120, 0);
        this.createButton("SKIP", 200, 0);
    };

    // FORCE opacity to 0 regardless of what system tries to do
    CY_Window_DialogMessage.prototype._updateOpacity = function () {
        this.opacity = 0;
        this.backOpacity = 0;
    };

    // Override updateBackground to prevent it from resetting opacity based on game message settings
    CY_Window_DialogMessage.prototype.updateBackground = function () {
        this._background = $gameMessage.background();
        // Ignore the standard setBackgroundType which toggles opacity
        // We always want transparency for the main window frame
        this.opacity = 0;
        this.backOpacity = 0;
    };

    // Override standard update to ensure our opacity is forced every frame if needed (brute force safety)
    var _CY_WinMsg_update = CY_Window_DialogMessage.prototype.update;
    CY_Window_DialogMessage.prototype.update = function () {
        _CY_WinMsg_update.call(this);
        this.opacity = 0;
        this.backOpacity = 0;
    };

    CY_Window_DialogMessage.prototype.createButton = function (label, x, y) {
        var btn = new PIXI.Container();
        btn.x = x;
        btn.y = y;

        // Bg
        var g = new PIXI.Graphics();
        g.beginFill(0x000000, 0.5);
        g.lineStyle(1, 0xFFFFFF, 0.5);
        g.drawRect(0, 0, 70, 30);
        g.endFill();
        btn.addChild(g);

        // Text
        var style = { fontFamily: 'GameFont', fontSize: 14, fill: 0xFFFFFF, align: 'center' };
        var txt = new PIXI.Text(label, style);
        txt.anchor.set(0.5, 0.5);
        txt.x = 35;
        txt.y = 15;
        btn.addChild(txt);

        this._uiContainer.addChild(btn);
    };

    // Override standard padding to shift text
    CY_Window_DialogMessage.prototype.standardPadding = function () {
        return 20;
    };

    // Adjust text area rect
    CY_Window_DialogMessage.prototype.contentsHeight = function () {
        return this.windowHeight() - 40 - (this.standardPadding() * 2);
    };

    // Shift text down below buttons/decor
    CY_Window_DialogMessage.prototype.newLineX = function () {
        return $gameMessage.faceName() === '' ? 0 : 168; // default
    };

    // We need to account for the top margin (40px)
    // Window_Base draws contents at padding, padding.
    // If we want text to start lower, we can adjust origin or standardPadding.
    // BUT standardPadding affects all sides.
    // Simpler: Just override drawMessageFace and processNormalCharacter positioning?
    // Actually, Window_Message uses `newPage` to reset textState.y = 0.

    var _Window_Message_newPage = Window_Message.prototype.newPage;
    CY_Window_DialogMessage.prototype.newPage = function (textState) {
        _Window_Message_newPage.call(this, textState);
        textState.y += 30; // Push text down
    };

    // Also push face down
    CY_Window_DialogMessage.prototype.drawMessageFace = function () {
        this.drawFace($gameMessage.faceName(), $gameMessage.faceIndex(), 0, 30);
        ImageManager.releaseReservation(this._imageReservationId);
    };

})();


//-----------------------------------------------------------------------------

/*:
 * @plugindesc Lobby Scene for CY_UI
 * @author Antigravity
 */

(function () {
    //-----------------------------------------------------------------------------
    // CY_Scene_Lobby
    //-----------------------------------------------------------------------------

    function CY_Scene_Lobby() {
        this.initialize.apply(this, arguments);
    };

    window.CY_Scene_Lobby = CY_Scene_Lobby;

    // Inherit from CY_Scene_MenuBase to prevent Map Interpreter execution
    CY_Scene_Lobby.prototype = Object.create(CY_Scene_MenuBase.prototype);
    CY_Scene_Lobby.prototype.constructor = CY_Scene_Lobby;

    CY_Scene_Lobby.prototype.create = function () {
        CY_Scene_MenuBase.prototype.create.call(this);

        // Define colors if CY_Main is loaded, otherwise defaults
        this.Colors = (typeof CY_Main !== 'undefined' && CY_Main.Colors) ? CY_Main.Colors : {
            cyan: '#5CF5FA',
            cyanDark: '#1B0E18',
            darkRed: '#842624',
            lightRed: '#FF6158',
            backgroundBlack: 'rgba(0, 0, 0, 0.7)',
            inactiveText: '#8a8a8a',
            white: '#ffffff',
            yellow: '#f0f000'
        };
        this.updateScale(); // Initialize scale

        this.createBackgroundPattern(); // New background pattern
        this.createPartyDisplay();
        this.createLobbyUI(); // Top bar
        this.createCommandWindow(); // Hexagon buttons
    };

    CY_Scene_Lobby.prototype.updateScale = function () {
        var w = Graphics.width;
        var h = Graphics.height;
        this._uiScale = 1.0;
        if (w < 1200) {
            var baseW = 1200;
            var baseH = 800;
            var sW = w / baseW;
            var sH = h / baseH;
            this._uiScale = Math.min(sW, sH);
        } else if (w > 2000) {
            var baseW = 2000;
            var baseH = 1000;
            var sW = w / baseW;
            var sH = h / baseH;
            this._uiScale = Math.min(sW, sH);
        }
    };

    CY_Scene_Lobby.prototype.resize = function () {
        if (CY_Scene_MenuBase.prototype.resize) {
            CY_Scene_MenuBase.prototype.resize.call(this);
        } else {
            Scene_MenuBase.prototype.resize.call(this);
        }

        this.updateScale();

        // Refresh Background
        if (this._bgPatternContainer) {
            this.removeChild(this._bgPatternContainer);
            this.createBackgroundPattern();
        }

        // Refresh Party
        if (this._partyContainer) {
            this.removeChild(this._partyContainer);
            this.createPartyDisplay();
        }

        // Refresh Top Bar
        if (this._lobbyContainer) {
            this.removeChild(this._lobbyContainer);
            this.createLobbyUI();
        }

        // Refresh Command Window
        if (this._commandWindow) {
            var index = this._commandWindow.index();
            // Completely recreate the window to fix potential drawing context issues on resize
            this._windowLayer.removeChild(this._commandWindow);
            this._commandWindow = null;

            this.createCommandWindow();
            this._commandWindow.select(index);
            this._commandWindow.activate();
        }
    };

    // New 45 degree pattern background
    CY_Scene_Lobby.prototype.createBackgroundPattern = function () {
        this._bgPatternContainer = new PIXI.Container();
        this.addChild(this._bgPatternContainer);

        var g = new PIXI.Graphics();

        // 1. Skewed stripes pattern
        // Draw many lines at 45 degrees
        // g.lineStyle(2, 0x000000, 0.2);

        // Covering the screen with diagonal lines
        // var step = 40;
        var w = Graphics.width;
        var h = Graphics.height;
        // var max = w + h;

        // for (var i = -h; i < w; i += step) {
        //     g.moveTo(i, 0);
        //     g.lineTo(i + h, h);
        // }

        // 2. Bottom Triangle Decoration
        // A large dark triangle at the bottom right
        g.beginFill(0x000000, 0.5);
        g.moveTo(0, h);
        g.lineTo(w, h);
        g.lineTo(w, h - 200);
        g.lineTo(0, h);
        g.endFill();

        this._bgPatternContainer.addChild(g);
    };

    CY_Scene_Lobby.prototype.createLobbyUI = function () {
        this._lobbyContainer = new PIXI.Container();
        if (this._uiScale) {
            this._lobbyContainer.scale.set(this._uiScale);
        }
        this.addChild(this._lobbyContainer);
        this.createTopBar();
    };

    CY_Scene_Lobby.prototype.createCommandWindow = function () {
        // Create the interactive command window with scale
        this._commandWindow = new CY_Window_LobbyCommand(this._uiScale);
        this._commandWindow.setHandler('attack', this.onCommandAttack.bind(this));
        this._commandWindow.setHandler('valkyrja', this.onCommandValkyrja.bind(this));
        this._commandWindow.setHandler('equipment', this.onCommandEquipment.bind(this));
        this._commandWindow.setHandler('supply', this.onCommandSupply.bind(this));
        this._commandWindow.setHandler('cancel', this.popScene.bind(this)); // Back to Title/Map

        this.addWindow(this._commandWindow);

        // Debug Safe Box for Command Window
        if (this._cmdDebugBox) {
            this.removeChild(this._cmdDebugBox);
        }
        this._cmdDebugBox = new PIXI.Graphics();

        var w = this._commandWindow.width;
        var h = this._commandWindow.height;
        var x = this._commandWindow.x;
        var y = this._commandWindow.y;

        this._cmdDebugBox.lineStyle(2, 0x00FFFF, 0.8); // Cyan Box
        this._cmdDebugBox.beginFill(0x00FFFF, 0.1);
        this._cmdDebugBox.drawRect(x, y, w, h);
        this._cmdDebugBox.endFill();
        this.addChild(this._cmdDebugBox);
    };

    // Command Handlers (Placeholders for now)
    CY_Scene_Lobby.prototype.onCommandAttack = function () {
        console.log("Attack Selected");
        this._commandWindow.activate();
    };

    CY_Scene_Lobby.prototype.onCommandValkyrja = function () {
        console.log("Valkyrja Selected");
        this._commandWindow.activate();
    };

    CY_Scene_Lobby.prototype.onCommandEquipment = function () {
        console.log("Equipment Selected");
        this._commandWindow.activate();
    };

    CY_Scene_Lobby.prototype.onCommandSupply = function () {
        console.log("Supply Selected");
        this._commandWindow.activate();
    };

    CY_Scene_Lobby.prototype.createTopBar = function () {
        // Full width bar (unscaled coordinates)
        var bar = new PIXI.Graphics();
        bar.beginFill(0x000000, 0.6);
        bar.drawRect(0, 0, Graphics.width / (this._uiScale || 1.0), 60);
        bar.endFill();
        
        // Red bottom border like in CY_Scene_File
        var redColor = parseInt((this.Colors.lightRed || '#FF6158').replace('#', ''), 16);
        bar.beginFill(redColor);
        bar.drawRect(0, 58, Graphics.width / (this._uiScale || 1.0), 2);
        bar.endFill();
        
        this._lobbyContainer.addChild(bar);

        var style = { fontFamily: 'GameFont', fontSize: 20, fill: 0xFFFFFF };
        var txt = new PIXI.Text("PLAYER 202906517   LV.11", style);
        txt.x = 20;
        txt.y = 15;
        this._lobbyContainer.addChild(txt);

        // Currencies
        var curX = (Graphics.width / (this._uiScale || 1.0)) - 300;
        var txt2 = new PIXI.Text("💎 265   💰 98215", style);
        txt2.x = curX;
        txt2.y = 15;
        this._lobbyContainer.addChild(txt2);
    };

    CY_Scene_Lobby.prototype.createPartyDisplay = function () {
        // Fallback: If party is empty (testing from menu), add dummy actors
        if ($gameParty.members().length === 0) {
            // Add default IDs 1, 2, 3
            $gameParty.addActor(1);
            $gameParty.addActor(2);
            $gameParty.addActor(3);
        }

        // Display the 3 party members on the left
        this._partyContainer = new PIXI.Container();
        this.addChild(this._partyContainer);

        var members = $gameParty.members();
        var scale = this._uiScale || 1.0;

        // Expand the character area by 10% for larger images
        // Allow 10% overlap with command window on right
        // Allow 10% cut-off on left for right character
        var baseBoxX = 440; // Shifted right by 10% (was 400)
        var baseBoxY = Graphics.height;

        // Apply scale to positioning
        var boxX = baseBoxX * scale;
        var boxY = baseBoxY;

        // Increased spacing by 10% for larger spread
        var basePositions = [
            { x: 0, y: 0, scale: 1.1, z: 2 }, // Center (10% larger)
            { x: -242, y: -22, scale: 0.935, z: 1 }, // Left (10% more offset, 10% larger)
            { x: 242, y: -22, scale: 0.935, z: 1 }  // Right (10% more offset, 10% larger)
        ];

        // Sort members to draw back-most first (Painter's Algorithm)
        var visuals = [];

        members.forEach((actor, index) => {
            if (index >= 3) return;

            var charData = this.findCharData(actor.name());
            var imgName = charData ? charData.image : "";

            if (imgName) {
                var sprite = new Sprite();
                sprite.bitmap = ImageManager.loadPicture(imgName);
                sprite.anchor.set(0.5, 1.0);

                var pos = basePositions[index] || { x: 0, y: 0, scale: 1, z: 0 };

                // Apply UI scale to positions and character scale
                sprite.x = boxX + (pos.x * scale);
                sprite.y = boxY + (pos.y * scale);
                sprite.scale.set(pos.scale * scale);
                sprite.zIndex = pos.z;

                visuals.push(sprite);
            } else {
                // Draw MISSING box if no img
                var pos = basePositions[index] || { x: 0, y: 0, scale: 1, z: 0 };
                var debugG = new PIXI.Graphics();
                debugG.lineStyle(4, 0xFF0000, 1);
                debugG.drawRect(-50, -200, 100, 200);
                debugG.x = boxX + (pos.x * scale);
                debugG.y = boxY + (pos.y * scale);
                debugG.scale.set(pos.scale * scale);
                debugG.zIndex = 100;

                var txt = new PIXI.Text(actor.name() + "\nNO IMG", { fill: 'red', stroke: 'black', strokeThickness: 2 });
                txt.anchor.set(0.5, 1);
                txt.y = -100;
                debugG.addChild(txt);

                this._partyContainer.addChild(debugG);
            }
        });

        // Sort by zIndex (lowest first)
        visuals.sort((a, b) => a.zIndex - b.zIndex);

        visuals.forEach(sprite => {
            this._partyContainer.addChild(sprite);
        });
    };

    CY_Scene_Lobby.prototype.findCharData = function (name) {
        if (CY_Scene_CharacterPick && CY_Scene_CharacterPick.prototype.getCharacterData) {
            var data = CY_Scene_CharacterPick.prototype.getCharacterData();
            return data.find(c => c.name.toUpperCase() === name.toUpperCase());
        }
        return null;
    };


    //-----------------------------------------------------------------------------
    // CY_Window_LobbyCommand
    //-----------------------------------------------------------------------------

    function CY_Window_LobbyCommand() {
        this.initialize.apply(this, arguments);
    }

    CY_Window_LobbyCommand.prototype = Object.create(CY_Window_Selectable.prototype);
    CY_Window_LobbyCommand.prototype.constructor = CY_Window_LobbyCommand;

    CY_Window_LobbyCommand.prototype.initialize = function (uiScale) {
        this._uiScale = uiScale || 1.0;
        
        // Base dimensions at 1.0 scale
        var baseW = 400;
        var baseH = 500;
        
        // Apply scale
        var w = baseW * this._uiScale;
        var h = baseH * this._uiScale;
        
        // Right adjusted with 20px padding
        var x = Graphics.width - w - 20;
        // Vertically centered
        var y = (Graphics.height - h) / 2;

        // Adjusted size for Pointy-Topped Hex (scaled)
        this.hexWidth = 160 * this._uiScale;
        this.hexHeight = 140 * this._uiScale;

        this._list = [];
        this.clearCommandList();
        this.makeCommandList();

        CY_Window_Selectable.prototype.initialize.call(this, x, y, w, h);

        this.opacity = 0;
        this.refresh();
        this.select(0);
        this.activate();
    };

    // Override to hide default Cyberpunk background explicitly
    CY_Window_LobbyCommand.prototype.refreshCyBackground = function () {
        if (this._cyBackSprite) {
            this._cyBackSprite.visible = false;
        }
    };

    CY_Window_LobbyCommand.prototype.clearCommandList = Window_Command.prototype.clearCommandList;
    CY_Window_LobbyCommand.prototype.addCommand = Window_Command.prototype.addCommand;
    CY_Window_LobbyCommand.prototype.commandName = Window_Command.prototype.commandName;
    CY_Window_LobbyCommand.prototype.commandSymbol = Window_Command.prototype.commandSymbol;
    CY_Window_LobbyCommand.prototype.isCommandEnabled = Window_Command.prototype.isCommandEnabled;
    CY_Window_LobbyCommand.prototype.currentData = Window_Command.prototype.currentData;
    CY_Window_LobbyCommand.prototype.isCurrentItemEnabled = Window_Command.prototype.isCurrentItemEnabled;
    CY_Window_LobbyCommand.prototype.currentSymbol = Window_Command.prototype.currentSymbol;
    CY_Window_LobbyCommand.prototype.callOkHandler = Window_Command.prototype.callOkHandler;
    CY_Window_LobbyCommand.prototype.findSymbol = Window_Command.prototype.findSymbol;
    CY_Window_LobbyCommand.prototype.selectSymbol = Window_Command.prototype.selectSymbol;
    CY_Window_LobbyCommand.prototype.maxItems = function () { return this._list.length; };
    CY_Window_LobbyCommand.prototype.makeCommandList = function () {
        this.addCommand("ATTACK", "attack", true);
        this.addCommand("VALKYRJA", "valkyrja", true);
        this.addCommand("EQUIPMENT", "equipment", true);
        this.addCommand("SUPPLY", "supply", true);
    };

    // Override itemRect for Closer Diamond layout
    CY_Window_LobbyCommand.prototype.itemRect = function (index) {
        var rect = new Rectangle();

        var hexWidth = this.hexWidth;
        var hexHeight = this.hexHeight;

        var cx = this.width / 2 - this.standardPadding();
        var cy = this.height / 2 - this.standardPadding();

        // Base offsets scaled
        var yOffset = 115 * this._uiScale;
        var xOffset = 85 * this._uiScale;

        var x, y;

        switch (index) {
            case 0: // ATTACK (Top)
                x = cx;
                y = cy - yOffset;
                break;
            case 1: // VALKYRJA (Left)
                x = cx - xOffset;
                y = cy;
                break;
            case 2: // EQUIPMENT (Right)
                x = cx + xOffset;
                y = cy;
                break;
            case 3: // SUPPLY (Bottom)
                x = cx;
                y = cy + yOffset;
                break;
            default:
                x = 0; y = 0;
        }

        rect.width = hexWidth;
        rect.height = hexHeight;
        rect.x = x - (hexWidth / 2);
        rect.y = y - (hexHeight / 2);

        return rect;
    };

    CY_Window_LobbyCommand.prototype.drawItem = function (index) {
        var rect = this.itemRect(index);
        var label = this._list[index].name;
        var Colors = (typeof CY_Main !== 'undefined' && CY_Main.Colors) ? CY_Main.Colors : {
            cyan: '#5CF5FA', darkRed: '#842624', lightRed: '#FF6158', warning: '#f0f000', white: '#ffffff'
        };

        var ctx = this.contents.context;
        var x = rect.x;
        var y = rect.y;
        var w = rect.width;
        var h = rect.height;

        // Calculate Hexagon Geometry
        var cx = x + w / 2;
        var cy = y + h / 2;
        var rx = w / 2;
        var ry = h / 2;

        ctx.save();
        ctx.beginPath();
        // Pointy-Topped Hexagon: Vertices at -90 (Top), -30, 30, 90 (Bottom), 150, 210
        for (var i = 0; i < 6; i++) {
            var angle_deg = -90 + (60 * i);
            var angle_rad = Math.PI / 180 * angle_deg;
            var vx = cx + rx * Math.cos(angle_rad);
            var vy = cy + ry * Math.sin(angle_rad);
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
        }
        ctx.closePath();

        // Clip to hexagon for stripe drawing
        ctx.save();
        // Remove clip call if we aren't drawing stripes outside bounds, 
        // but we are removing stripes entirely per request.

        // 1. Fill Background
        ctx.fillStyle = 'rgba(20, 10, 10, 0.7)';
        ctx.fill();

        // 2. Stripes REMOVED per user request

        // 3. Draw Border
        // The previous issue was likely that the stroke was drawn AFTER clip, or clipped out, 
        // or the path was closed and lost.
        // We need to re-stroke the path we just filled.
        ctx.strokeStyle = Colors.lightRed;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore(); // Restore context (though we didn't clip this time)

        // 4. Trace Bottom Triangle
        // Needs to match the angle of the hexagon bottom.
        // Hex bottom vertex is at 90 deg.
        // Bottom-Right vertex is at 30 deg. Bottom-Left is 150 deg.
        // We want a wide, flat triangle that mimics the bottom "V" of the hex.

        var bY = cy + ry; // Bottom Y tip

        // Slightly flatter triangle (scaled)
        var triH = 10 * this._uiScale;
        var triW = 32 * this._uiScale;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, bY - 4 * this._uiScale); // Bottom Tip (slightly inset from hex border)
        ctx.lineTo(cx + triW / 2, bY - 4 * this._uiScale - triH);
        ctx.lineTo(cx - triW / 2, bY - 4 * this._uiScale - triH);
        ctx.closePath();

        ctx.fillStyle = Colors.warning;
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = Colors.warning; // Yellow/Orange
        ctx.fill();

        ctx.restore();

        // 5. Text
        this.contents.fontFace = 'GameFont';
        this.contents.fontSize = 28 * this._uiScale;
        this.contents.outlineColor = 'rgba(0,0,0,0.8)';
        this.contents.outlineWidth = 5 * this._uiScale;
        this.changeTextColor(Colors.white);
        this.drawText(label, x, y + (h - 28 * this._uiScale) / 2 - 10 * this._uiScale, w, 'center');

        // Subtext
        this.contents.fontSize = 14 * this._uiScale;
        this.changeTextColor(Colors.cyan);
        var subText = (index === 0) ? "ACTION" : (index === 1) ? "UNIT" : (index === 2) ? "GEAR" : "SHOP";
        this.drawText(subText, x, y + (h - 28 * this._uiScale) / 2 + 20 * this._uiScale, w, 'center');
    };

    // Update Highlight Position
    CY_Window_LobbyCommand.prototype.updateHighlight = function () {
        if (!this._highlightSprite) return;

        var shouldShow = this.index() >= 0 && this.active;
        this._highlightTargetAlpha = shouldShow ? 1.0 : 0;

        if (shouldShow) {
            var rect = this.itemRect(this.index());
            var expansion = 10 * this._uiScale;
            var targetX = rect.x - expansion;
            var targetY = rect.y - expansion;

            if (!this._clientArea) {
                targetX += this.standardPadding();
                targetY += this.standardPadding();
            }

            this._highlightSprite.x = targetX + expansion * 0.5;
            this._highlightSprite.y = targetY + expansion * 0.5;
            this._highlightSprite.width = this.hexWidth + expansion * 1;
            this._highlightSprite.height = this.hexHeight + expansion * 1;
            this._highlightSprite.visible = true;

            this._expansion = expansion;

            if (this._lastSelectedIndex !== this.index()) {
                this.refreshHighlight(rect.width, rect.height);
                this._lastSelectedIndex = this.index();
                this._highlightCurrentAlpha = 1.0;
            }
        }
    };

    // Refresh Highlight (Pointy-Topped Hexagon)
    CY_Window_LobbyCommand.prototype.refreshHighlight = function (baseW, baseH) {
        var Colors = (typeof CY_Main !== 'undefined' && CY_Main.Colors) ? CY_Main.Colors : { cyan: '#5CF5FA' };
        var expansion = this._expansion || (10 * this._uiScale);
        var w = baseW + (expansion * 1);
        var h = baseH + (expansion * 1);

        var bmp = this._highlightSprite.bitmap;
        if (bmp.width !== w || bmp.height !== h) {
            bmp.resize(w, h);
        }
        bmp.clear();

        var ctx = bmp.context;
        var cx = w / 2;
        var cy = h / 2;
        var rx = w / 2;
        var ry = h / 2;

        ctx.save();
        ctx.beginPath();
        // Match drawItem geometry: -90, -30, 30, 90, 150, 210
        for (var i = 0; i < 6; i++) {
            var angle_deg = -90 + (60 * i);
            var angle_rad = Math.PI / 180 * angle_deg;
            var vx = cx + rx * Math.cos(angle_rad);
            var vy = cy + ry * Math.sin(angle_rad);
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
        }
        ctx.closePath();

        ctx.fillStyle = 'rgba(92, 245, 250, 0.2)';
        ctx.fill();

        ctx.strokeStyle = Colors.cyan;
        ctx.lineWidth = 4 * this._uiScale; // Outer glow border (scaled)
        ctx.stroke();

        ctx.restore();
        bmp._baseTexture.update();
    };

})();


//-----------------------------------------------------------------------------

/*:
 * @plugindesc Game_Battler extensions for CY Battle System
 */

// We define a helper namespace or mixin, but since Game_Battler is global pattern,
// we'll apply the mixin logic here or allow CY_Scene_Battle to enable it.
// Given the user request for "CY_Game_Enemy", we will structure this similarly.

// Since the effects (CorruptStages) seem persistent or critical to the game mechanics
// derived from CorruptBattleLine.js, we should probably apply them globally OR
// only when the logic is effectively active.
// However, the user request says "Game_Enemy overwrite would become some CY_Game_Enemy where you'd hook the methods needed only when in CY_Scene_Battle."
// For Game_Battler (states), it seems to be mechanics that might apply generally if the battle system assumes these states exist.
// But following the instruction, we will try to scope it or just define the logic here.

const CY_CorruptStages = {
    // key = "stage", value = ordered list of state IDs
    0: [52, 53, 54, 55], // Worms
    2: [43, 44, 45, 46], // Tentacles
    3: [47, 48, 49, 50], // Slime
    4: [33, 34, 35, 36, 37], // Ball
    5: [38, 39, 40, 41, 42], // Wall
};

// Helper function to be used by Game_Battler mixin
function CY_Game_Battler_getCorruptState(battler) {
    if (battler.isStateAffected(10)) return "2"; // QB2.png
    if (battler.isStateAffected(11)) return "3"; // QB3.png
    if (battler.isStateAffected(12)) return "H"; // QBH.png
    if (battler.isStateAffected(13)) return "R"; // QBR.png
    if (battler.isStateAffected(14)) return "TKO"; // QBTKO.png

    if (battler.isStateAffected(18)) return "B"; // DRONESTATEFOREVER
    if (battler.isStateAffected(19)) return "Q"; // Become Bee Drone
    if (battler.isStateAffected(20)) return "R"; // Resin(DONE)
    if (battler.isStateAffected(21)) return "RB"; // Resin(DONEBEE)
    if (battler.isStateAffected(23)) return "B2"; // Bound(BEE)
    if (battler.isStateAffected(24)) return "B2"; // Bound(EX)(BEE)

    if (battler.isStateAffected(30)) return "2"; // Bound
    if (battler.isStateAffected(31)) return "2"; // Bound(EX)
    if (battler.isStateAffected(106)) return "TKO"; // TKO (Ally) Persistent

    if (battler.isStateAffected(302)) return "H"; // Hypno2
    if (battler.isStateAffected(303)) return "H"; // Hypno2
    if (battler.isStateAffected(305)) return "HB"; // Hypno2(BEE)
    if (battler.isStateAffected(306)) return "HB"; // Hypno2(BEE)
    return null;
}

// Logic for adding state with corruption progression
function CY_Game_Battler_addState(battler, stateId, originalMethod) {
    if (!(SceneManager._scene instanceof CY_Scene_Battle)) {
        return originalMethod.call(battler, stateId);
    }

    // look for any stage whose list contains the attempted stateId
    for (const stageKey in CY_CorruptStages) {
        const list = CY_CorruptStages[stageKey];
        const attemptedIdx = list.indexOf(stateId);
        if (attemptedIdx > -1) {
            // found a matching stage list -> time to "progress"
            let currIdx = -1;
            for (let i = 0; i < list.length; i++) {
                if (battler.isStateAffected(list[i])) {
                    currIdx = i;
                }
            }

            let nextIdx;
            if (currIdx === -1) {
                nextIdx = attemptedIdx;
            } else if (currIdx < list.length - 1) {
                nextIdx = currIdx + 1;
            } else {
                return; // already at final corrupt state
            }

            const newStateId = list[nextIdx];
            // erase *any* state from this stage
            for (const sid of list) {
                if (battler.isStateAffected(sid)) {
                    battler.removeState(sid);
                }
            }
            battler._needRefresh = true;
            return originalMethod.call(battler, newStateId);
        }
    }
    return originalMethod.call(battler, stateId);
}

// Apply hooks
const _Game_Battler_addState = Game_Battler.prototype.addState;
Game_Battler.prototype.addState = function (stateId) {
    return CY_Game_Battler_addState(this, stateId, _Game_Battler_addState);
};

// Add helper method to prototype (safe to add globally usually)
Game_Battler.prototype.getCorruptState = function () {
    return CY_Game_Battler_getCorruptState(this);
};

// Global actor change helper
window.change_class = function (actorId, classId, keepExp) {
    keepExp = !!keepExp;
    const actor = $gameActors.actor(actorId);
    if (!actor) {
        console.warn(`change_class: No actor found with ID ${actorId}`);
        return;
    }
    actor.changeClass(classId, keepExp);
    actor.refresh();
};


//-----------------------------------------------------------------------------

/*:
 * @plugindesc Enemy Logic extensions for CY Battle System
 */

function CY_Game_Enemy() {
    throw new Error('This is a static class');
}

CY_Game_Enemy.parseSkillUseAI = function (note) {
    const blocks = [];
    const tagRegex = /<Skill_Use_AI:\s*(\d+)>\s*([\s\S]*?)<\/skill_use_AI>/gi;
    let match;
    while ((match = tagRegex.exec(note))) {
        const skillId = Number(match[1]);
        const body = match[2].trim();
        const lines = body.split(/\r?\n/).map(l => l.trim()).filter(l => l);
        const conditions = [];
        let selection = null;
        for (const line of lines) {
            if (/^Select_If:\s*(.+)$/i.test(line)) {
                conditions.push({ type: "select_if", expr: RegExp.$1.trim() });
            } else if (/^Remove_If:\s*(.+)$/i.test(line)) {
                conditions.push({ type: "remove_if", expr: RegExp.$1.trim() });
            } else if (/^Select_Random$/i.test(line)) {
                selection = "random";
            } else if (/^Select_Default$/i.test(line)) {
                selection = "default";
            }
        }
        blocks.push({ skillId, conditions, selection });
    }
    return blocks;
};

CY_Game_Enemy.evaluateSkillUseAI = function (enemy, rules, t) {
    const valid = [];
    const defaults = [];

    for (const rule of rules) {
        // 1) Remove any if any "remove_if" expr is true
        const isRemoved = rule.conditions
            .filter(c => c.type === "remove_if")
            .some(c => CY_Game_Enemy.evalConditionAI(enemy, c.expr, t));
        if (isRemoved) continue;

        // 2) If there are select_if rules, require at least one to be true
        const selects = rule.conditions.filter(c => c.type === "select_if");
        if (selects.length > 0) {
            if (selects.some(c => CY_Game_Enemy.evalConditionAI(enemy, c.expr, t))) {
                valid.push(rule.skillId);
            }
        } else if (rule.selection === "default") {
            defaults.push(rule.skillId);
        } else {
            valid.push(rule.skillId);
        }
    }

    if (valid.length > 0) return valid;
    return defaults;
};

CY_Game_Enemy.evalConditionAI = function (enemy, expr, t) {
    // 1) t.state?(ID)
    const stateRegex = /^\s*t\.state\?\(\s*(\d+)\s*\)\s*$/i;
    let match = stateRegex.exec(expr);
    if (match) {
        const stateId = Number(match[1]);
        // t is usually 'this' (the enemy) or the target? 
        // In CorruptBattleLine.js usage: evalConditionAI(expr, t). 
        // And it was called with t._states checks.
        // wait, 't' in CorruptBattleLine.js Logic seems to be referring to 'this' (the enemy itself) or target?
        // Ah, in verify: "evalConditionAI(c.expr, t)".
        // And "Game_Enemy.prototype.parseSkillUseAI"
        // Actually, CorruptBattleLine line 773: evalConditionAI(expr, t).
        // line 739: evaluateSkillUseAI(rules, t).
        // Usage of 't' suggests 'target' or 'self'.
        // In ruby implementations often 't' is target, 's' is user.
        // But looking at line 780: `return Array.isArray(t._states) && t._states.includes(stateId);`
        // It checks t's states.
        return t.isStateAffected(stateId);
    }

    // 2) (t.hp_rate * 100) <= N
    const hpRateRegex = /^\s*\(\s*t\.hp_rate\s*\*\s*100\s*\)\s*<=\s*(\d+(?:\.\d+)?)\s*$/i;
    match = hpRateRegex.exec(expr);
    if (match) {
        const threshold = parseFloat(match[1]);
        return t.hpRate() * 100 <= threshold;
    }

    console.warn(`Unsupported AI condition: ${expr}`);
    return false;
};

// Hook into Game_Enemy
const _Game_Enemy_makeActions = Game_Enemy.prototype.makeActions;
Game_Enemy.prototype.makeActions = function () {
    if (SceneManager._scene instanceof CY_Scene_Battle) {
        this.clearActions();
        if (this.canMove()) {
            // Check for AI rules in note
            // Optimization: cache parsed rules?
            const rules = CY_Game_Enemy.parseSkillUseAI(this.enemy().note);
            if (rules && rules.length > 0) {
                // Determine skills to use
                const skillIds = CY_Game_Enemy.evaluateSkillUseAI(this, rules, this);
                if (skillIds.length > 0) {
                    const skillId = skillIds[Math.floor(Math.random() * skillIds.length)];
                    const action = new Game_Action(this);
                    action.setSkill(skillId);
                    action.decideRandomTarget();
                    this._actions.push(action);
                    return;
                }
            }
            // Fallback to default behavior if no custom AI triggered
            _Game_Enemy_makeActions.call(this);
        }
    } else {
        _Game_Enemy_makeActions.call(this);
    }
};

// ----------------------------------------------------------------------------
// Positioning Helpers and Overrides
// ----------------------------------------------------------------------------

CY_Game_Enemy.setupTroopFormatted = function () {
    // Layout constants
    // Use UI scale from scene if available
    var scale = 1.0;
    if (SceneManager._scene && typeof SceneManager._scene._uiScale === 'number') {
        scale = SceneManager._scene._uiScale;
    }

    const cols = 3;
    const startX = Graphics.boxWidth - (80 * scale);
    const startY = Graphics.boxHeight * 0.55;
    const hSpacing = 180 * scale;
    const vSpacing = 120 * scale;

    const enemies = $gameTroop.members();
    console.log("CY_Game_Enemy.setupTroopFormatted: Re-positioning " + enemies.length + " enemies");

    let i = 0;
    for (let k = 0; k < enemies.length; k++) {
        const enemy = enemies[k];
        if (enemy.enemyId() !== 5) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = startX - (cols - col - 1) * hSpacing - ((i >= 3 && i < 6) ? hSpacing * 0.5 : 0);
            const y = startY + row * vSpacing;

            enemy._screenX = x;
            enemy._screenY = y;
            console.log(" -> Enemy " + k + " moved to (" + x + "," + y + ")");
            i++;
        }
    }
};

// Override Game_Troop.setup to enforce this logic from the start
// This ensures that when BattleManager/DataManager sets up the troop,
// we use our grid layout instead of the default or rpg_basic.js layout.
const _Game_Troop_setup = Game_Troop.prototype.setup;
Game_Troop.prototype.setup = function (troopId) {
    // If not SideView, fall back to default behavior (which might be rpg_basic's implementation)
    // However, since we want to force our layout for this mode, we just check system setting.
    if ($gameSystem.isSideView()) {
        this.clear();
        this._troopId = troopId;
        this._enemies = [];

        // Layout constants
        const cols = 3;
        const startX = Graphics.boxWidth - 80;
        const startY = Graphics.boxHeight * 0.55;
        const hSpacing = 180;
        const vSpacing = 120;

        const members = this.troop().members;
        let i = 0;

        for (let k = 0; k < members.length; k++) {
            const m = members[k];
            if (!$dataEnemies[m.enemyId]) continue;

            let x = 0;
            let y = 0;

            if (m.enemyId !== 5) {
                const col = i % cols;
                const row = Math.floor(i / cols);
                x = startX - (cols - col - 1) * hSpacing - ((i >= 3 && i < 6) ? hSpacing * 0.5 : 0);
                y = startY + row * vSpacing;
                i++;
            }

            const enemy = new Game_Enemy(m.enemyId, x, y);
            if (m.hidden) {
                enemy.hide();
            }
            this._enemies.push(enemy);
        }
        this.makeUniqueNames();
    } else {
        _Game_Troop_setup.call(this, troopId);
    }
};

// ----------------------------------------------------------------------------
// Fix for rpg_basic.js interference
// ----------------------------------------------------------------------------

// rpg_basic.js adds setEnemyHome to Sprite_Enemy and calls it during updates, 
// which forces enemies to the left side of the screen. We override it to do nothing,
// preserving the positions set by our setupTroopFormatted logic.
Sprite_Enemy.prototype.setEnemyHome = function (index) {
    // Intentionally left empty
};


//-----------------------------------------------------------------------------

/*:
 * @plugindesc Sprite classes for CY Battle System
 */

// -----------------------------------------------------------------------------
// CY_Sprite_HUDGauge
// -----------------------------------------------------------------------------
function CY_Sprite_HUDGauge() {
    this.initialize(...arguments);
}
CY_Sprite_HUDGauge.prototype = Object.create(Sprite_Gauge.prototype);
CY_Sprite_HUDGauge.prototype.constructor = CY_Sprite_HUDGauge;

CY_Sprite_HUDGauge.prototype.drawLabel = function () { };
CY_Sprite_HUDGauge.prototype.drawValue = function () { };
CY_Sprite_HUDGauge.prototype.gaugeX = function () { return 0; };
CY_Sprite_HUDGauge.prototype.gaugeHeight = function () {
    switch (this._statusType) {
        case "hp": return 10;
        case "mp": return 5;
        case "tp": return 5;
        default: return 12;
    }
};

// -----------------------------------------------------------------------------
// CY_Sprite_InfoBar
// -----------------------------------------------------------------------------
function CY_Sprite_InfoBar() {
    this.initialize(...arguments);
}
CY_Sprite_InfoBar.prototype = Object.create(Sprite.prototype);
CY_Sprite_InfoBar.prototype.constructor = CY_Sprite_InfoBar;

CY_Sprite_InfoBar.prototype.initialize = function () {
    Sprite.prototype.initialize.call(this);
    this._battler = null;
    this.anchor.x = 0.5;
    this.anchor.y = 0;
    this.bitmap = new Bitmap(64, 8);
};

CY_Sprite_InfoBar.prototype.setup = function (battler) {
    this._battler = battler;
    // Remove children if re-setup? For now assuming fresh setup
    this.removeChildren();
    this._infoGauges = [];

    const GAUGE_WIDTH = 64;
    const GAUGE_HEIGHT = 8;
    // const GAUGE_SPACING = GAUGE_HEIGHT + 2; 

    let gap = 4;
    const X = -GAUGE_WIDTH / 2;

    // HP gauge
    this._hpGauge = new CY_Sprite_HUDGauge();
    this._hpGauge.setup(battler, "hp");
    this._hpGauge.move(X, 0);
    this._hpGauge.show();
    this.addChild(this._hpGauge);
    this._infoGauges.push(this._hpGauge);

    gap += this._hpGauge.gaugeHeight() + 2;

    // MP gauge
    this._mpGauge = new CY_Sprite_HUDGauge();
    this._mpGauge.setup(battler, "mp");
    this._mpGauge.move(X, gap);
    this._mpGauge.show();
    this.addChild(this._mpGauge);
    this._infoGauges.push(this._mpGauge);

    gap += this._mpGauge.gaugeHeight() + 2;

    // TP gauge
    if ($dataSystem.optDisplayTp) {
        this._tpGauge = new CY_Sprite_HUDGauge();
        this._tpGauge.setup(battler, "tp");
        this._tpGauge.move(X, gap);
        this._tpGauge.show();
        this.addChild(this._tpGauge);
        this._infoGauges.push(this._tpGauge);
    }

    // State-icon row
    this._stateIcon = new Sprite_StateIcon();
    this._stateIcon.setup(battler);
    this._stateIcon.x = -12;
    this._stateIcon.y = 0;
    this.addChild(this._stateIcon);
};

CY_Sprite_InfoBar.prototype.update = function () {
    Sprite.prototype.update.call(this);
    if (!this._battler) return;
};

// -----------------------------------------------------------------------------
// CY_Sprite_PlayerBattler
// -----------------------------------------------------------------------------
function CY_Sprite_PlayerBattler() {
    this.initialize(...arguments);
}
CY_Sprite_PlayerBattler.prototype = Object.create(Sprite_Actor.prototype);
CY_Sprite_PlayerBattler.prototype.constructor = CY_Sprite_PlayerBattler;

CY_Sprite_PlayerBattler.prototype.initialize = function (battler) {
    Sprite_Actor.prototype.initialize.call(this, battler);
};

// Mapping for actor names to prefixes
CY_Sprite_PlayerBattler.actorPrefix = {
    "Q-Bee": "QB",
    "Makoto=Nanaya": "Makoto",
    "Shantae": "STE",
    "Chaos Croc": "FCroc",
    "Tails-Ko": "Tails"
};

CY_Sprite_PlayerBattler.prototype.loadBitmap = function () {
    this.updateBitmap();
};

CY_Sprite_PlayerBattler.prototype.updateBitmap = function () {
    const battler = this._battler;
    if (!battler) return;

    const prefix = CY_Sprite_PlayerBattler.actorPrefix[battler.name()] || battler.name();
    const suffix = battler.getCorruptState ? (battler.getCorruptState() || "1") : "1";
    const name = prefix + suffix;
    const hue = battler.battlerHue ? battler.battlerHue() : 0;

    if (this._bitmapName !== name || this._bitmapHue !== hue) {
        this._bitmapName = name;
        this._bitmapHue = hue;
        // Use loadSvEnemy to load as static PNG from img/enemies
        this._mainSprite.bitmap = ImageManager.loadSvEnemy(name, hue);
    }
};

CY_Sprite_PlayerBattler.prototype.updateFrame = function () {
    Sprite_Battler.prototype.updateFrame.call(this);
    const bitmap = this._mainSprite.bitmap;
    if (bitmap) {
        // Simple breathing effect when selected
        if (this._selectShadow && this._selectShadow.visible) {
            this._breathCount = (this._breathCount || 0) + 1;
            const cycle = 120;
            const theta = (2 * Math.PI * (this._breathCount % cycle)) / cycle;
            this._mainSprite.scale.y = 1 + 0.01 * Math.sin(theta);
        } else {
            this._breathCount = 0;
            this._mainSprite.scale.y = 1;
        }
    }
};

CY_Sprite_PlayerBattler.prototype.setActorHome = function (index) {
    this.setHome(120 + index * 180, Graphics.boxHeight * 0.75 + index * 20);
};

CY_Sprite_PlayerBattler.prototype.moveToStartPosition = function () {
    this.startMove(-200, 0, 0);
};

CY_Sprite_PlayerBattler.prototype.createShadowSprite = function () {
    Sprite_Actor.prototype.createShadowSprite.call(this);

    // Selection ring
    const ring = new PIXI.Graphics();
    const height = 24;
    const width = height * 6;
    const lineWidth = 2;
    ring.lineStyle(lineWidth, 0xffff00, 1.0);
    ring.drawEllipse(0, 0, width / 2, height / 2);
    ring.endFill();

    ring.x = 0;
    ring.y = this._shadowSprite.y;
    ring.zIndex = this._shadowSprite.zIndex - 1;
    ring.visible = false;

    this._selectShadow = ring;
    this.addChild(ring);
};

CY_Sprite_PlayerBattler.prototype.stepForward = function () {
    this.startMove(12, 0, 12);
    if (this._selectShadow) this._selectShadow.visible = true;
};

CY_Sprite_PlayerBattler.prototype.stepBack = function () {
    this.startMove(0, 0, 12);
    if (this._selectShadow) this._selectShadow.visible = false;
};

CY_Sprite_PlayerBattler.prototype.update = function () {
    Sprite_Actor.prototype.update.call(this);
    if (this._selectShadow && this._selectShadow.visible) {
        const t = performance.now() / 200;
        const scale = 1 + 0.05 * Math.sin(t);
        this._selectShadow.scale.set(scale, scale);
    }
};

CY_Sprite_PlayerBattler.prototype.setBattler = function (battler) {
    Sprite_Actor.prototype.setBattler.call(this, battler);
    this._battler = battler;
};

CY_Sprite_PlayerBattler.prototype.setupWeaponAnimation = function () {
    // Disabled
};


//-----------------------------------------------------------------------------

/*:
 * @plugindesc Spriteset for CY Battle Scene
 */

function CY_Spriteset_Battle() {
    this.initialize.apply(this, arguments);
}

CY_Spriteset_Battle.prototype = Object.create(Spriteset_Battle.prototype);
CY_Spriteset_Battle.prototype.constructor = CY_Spriteset_Battle;

CY_Spriteset_Battle.prototype.initialize = function () {
    Spriteset_Battle.prototype.initialize.call(this);
};

CY_Spriteset_Battle.prototype.createActors = function () {
    this._actorSprites = [];

    const members = $gameParty.battleMembers();
    const count = members.length;
    if (count === 0) return;

    // Get scale from scene
    const scale = SceneManager._scene._uiScale || 1.0;

    for (let i = 0; i < $gameParty.maxBattleMembers(); i++) {
        if (i >= members.length) break;

        const battler = members[i];
        const sprite = new CY_Sprite_PlayerBattler();
        sprite.setBattler(battler);

        // Apply Scale
        sprite.scale.set(scale, scale);

        // Position with scaled spacing
        // Base X offset + (Index * Scaled Spacing)
        sprite.x = (Graphics.boxWidth * 0.05) + (i * 120 * scale);
        sprite.y = Graphics.boxHeight - (100 * scale);

        // InfoBar
        const hp = new CY_Sprite_InfoBar();
        hp.anchor.set(0.5, 1);
        hp.setup(battler);
        hp.y = -340; // Relative to sprite
        hp.x = -40;
        sprite.addChild(hp);

        this._actorSprites.push(sprite);
        this._battleField.addChild(sprite);
    }
};

CY_Spriteset_Battle.prototype.createEnemies = function () {
    const scale = SceneManager._scene._uiScale || 1.0;
    const enemies = $gameTroop.members();
    const sprites = [];

    // Layout Constants match CY_Game_Enemy.setupTroopFormatted
    const cols = 3;
    const startX = Graphics.boxWidth - (80 * scale);
    const startY = Graphics.boxHeight * 0.55;
    const hSpacing = 180 * scale;
    const vSpacing = 120 * scale;

    let i = 0;
    for (const enemy of enemies) {
        const sprite = new Sprite_Enemy(enemy);
        sprite.scale.set(scale, scale);

        // Position Logic
        if (enemy.enemyId() !== 5) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            // Calculate X from Right edge
            const x = startX - (cols - col - 1) * hSpacing - ((i >= 3 && i < 6) ? hSpacing * 0.5 : 0);
            const y = startY + row * vSpacing;

            // Set sprite home
            sprite.setHome(x, y);
            // Update enemy object for consistency
            enemy._screenX = x;
            enemy._screenY = y;

            i++;
        } else {
            // Preserve existing position for special enemy
            sprite.setHome(enemy.screenX(), enemy.screenY());
        }

        // Add HP/Info Gauge (Same style as Party)
        const hp = new CY_Sprite_InfoBar();
        hp.anchor.set(0.5, 1);
        hp.setup(enemy);

        // Counter-scale the HP bar so it stays readable if the enemy is very small
        // This ensures the bar is effectively 1.0 scale relative to the screen
        const invScale = 1.0 / scale;
        hp.scale.set(invScale, invScale);

        // Position relative to enemy sprite.
        // Note: Enemy sprites vary in height. We can try a fixed offset or dynamic.
        // For now, mirroring the actor offset but checking if we can do better.
        // Since bitmap might not be loaded, fixed is safer for immediate setup. 
        hp.y = -startY - sprite.height * sprite.scale.y; // Default somewhat lower than actors who might be tall
        hp.x = 0;

        sprite.addChild(hp);

        sprites.push(sprite);
    }

    sprites.sort(this.compareEnemySprite.bind(this));
    for (const sprite of sprites) {
        this._battleField.addChild(sprite);
    }
    this._enemySprites = sprites;
};

CY_Spriteset_Battle.prototype.updateActors = function () {
    Spriteset_Battle.prototype.updateActors.call(this);
};

CY_Spriteset_Battle.prototype.refreshLayout = function (scale) {
    this.recreateForResize(scale);
};

// Force Battleback to Factory
CY_Spriteset_Battle.prototype.battleback1Name = function () {
    return 'Factory';
};

CY_Spriteset_Battle.prototype.battleback2Name = function () {
    return ''; // Usually Factory is just one image or they act together. Assuming Factory implies Factory for back1.
    // If back2 is needed, the user might have meant both. Let's try just back1 for now or check if back2 exists?
    // Safest is maybe set back1 to Factory and back2 to empty or Factory depending on file structure.
    // Given "Force battleback to Factory", I'll set back1='Factory'.
};

CY_Spriteset_Battle.prototype.createBattleField = function () {
    // Override to use full Graphics width/height so it resizes/fills properly
    var width = Graphics.width;
    var height = Graphics.height;
    var x = 0;
    var y = 0;
    this._battleField = new Sprite();
    this._battleField.setFrame(x, y, width, height);
    this._battleField.x = x;
    this._battleField.y = y;
    this._baseSprite.addChild(this._battleField);
};

CY_Spriteset_Battle.prototype.recreateForResize = function (scale) {
    if (!scale) scale = 1.0;

    console.log("recreateForResize: Full Refresh");

    this.setFrame(0, 0, Graphics.width, Graphics.height);
    this._tone = [0, 0, 0, 0];
    this.opaque = true;
    this.createLowerLayer();
    this.createToneChanger();
    this.createUpperLayer();


    // 4. Recreate Enemies (First, for depth)
    this.createEnemies();

    // 5. Recreate Actors
    this.createActors();

    this.update();


    // 1. Destroy old BattleField and all its children (Battlebacks, Enemies, Actors)
    if (this._battleField) {
        this._baseSprite.removeChild(this._battleField);
        // We don't strictly need to destroy children as they will be GC'd, 
        // but clearing references is good.
        this._battleField = null;
        this._back1Sprite = null;
        this._back2Sprite = null;
        this._actorSprites = [];
        this._enemySprites = [];
    }


};


//-----------------------------------------------------------------------------

/*:
 * @plugindesc CY Scene Battle Main Class
 */

function CY_Scene_Battle() {
    this.initialize.apply(this, arguments);
}

CY_Scene_Battle.prototype = Object.create(Scene_Battle.prototype);
CY_Scene_Battle.prototype.constructor = CY_Scene_Battle;

CY_Scene_Battle.prototype.initialize = function () {
    Scene_Battle.prototype.initialize.call(this);
    this.updateUIScale();
};

CY_Scene_Battle.prototype.updateUIScale = function () {
    var w = Graphics.width;
    var h = Graphics.height;
    this._uiScale = 1.0;

    if (w < 1600 || h < 800) {
        // Calculate ratio
        // We want to scale down fairly aggressively if it's small (e.g. 1280x720)
        // 1280 / 1920 = 0.66
        var scaleW = w / 1600;
        var scaleH = h / 800;
        this._uiScale = Math.min(scaleW, scaleH);

        // Ensure it doesn't get too tiny or weird
        this._uiScale = Math.max(0.6, this._uiScale);
    }
};

CY_Scene_Battle.prototype.resize = function () {
    Scene_Battle.prototype.resize.call(this);
    this.updateUIScale();

    // "Nuclear" Resize: Recreate visible layer entirely
    console.log("CY_Scene_Battle: Nuclear Resize Triggered");

    // 1. Capture State
    const state = this.captureBattleState();

    // 2. Destroy Everything
    if (this._spriteset) {
        this.removeChild(this._spriteset);
        this._spriteset = null;
    }
    if (this._windowLayer) {
        this.removeChild(this._windowLayer);
        this._windowLayer = null;
    }

    // Clear Window References
    this._actorCommandWindow = null;
    this._partyCommandWindow = null;
    this._enemyWindow = null;
    this._skillWindow = null;
    this._itemWindow = null;
    this._actorWindow = null;
    this._helpWindow = null;
    this._messageWindow = null;
    this._statusWindow = null;
    this._logWindow = null;
    this._scrollTextWindow = null;
    this._cancelButton = null;
    this._menuButton = null;

    // 3. Rebuild Everything
    // This calls createSpriteset, createWindowLayer, createAllWindows
    this.createDisplayObjects();

    // 4. Restore State
    this.restoreBattleState(state);
};

CY_Scene_Battle.prototype.captureBattleState = function () {
    const state = {
        partyCmd: {
            active: this._partyCommandWindow && this._partyCommandWindow.active,
            visible: this._partyCommandWindow && this._partyCommandWindow.visible,
            index: this._partyCommandWindow ? this._partyCommandWindow.index() : 0
        },
        actorCmd: {
            active: this._actorCommandWindow && this._actorCommandWindow.active,
            visible: this._actorCommandWindow && this._actorCommandWindow.visible,
            index: this._actorCommandWindow ? this._actorCommandWindow.index() : 0,
            actor: BattleManager.actor() // Capture current actor context
        },
        enemyWnd: {
            active: this._enemyWindow && this._enemyWindow.active,
            visible: this._enemyWindow && this._enemyWindow.visible,
            index: this._enemyWindow ? this._enemyWindow.index() : 0
        },
        skillWnd: {
            active: this._skillWindow && this._skillWindow.active,
            visible: this._skillWindow && this._skillWindow.visible,
            index: this._skillWindow ? this._skillWindow.index() : 0
        },
        itemWnd: {
            active: this._itemWindow && this._itemWindow.active,
            visible: this._itemWindow && this._itemWindow.visible,
            index: this._itemWindow ? this._itemWindow.index() : 0
        },
        actorWnd: {
            active: this._actorWindow && this._actorWindow.active,
            visible: this._actorWindow && this._actorWindow.visible,
            index: this._actorWindow ? this._actorWindow.index() : 0
        },
        // Additional Windows requested
        statusWnd: {
            visible: this._statusWindow && this._statusWindow.visible
        },
        logWnd: {
            visible: this._logWindow && this._logWindow.visible
        },
        helpWnd: {
            visible: this._helpWindow && this._helpWindow.visible,
            text: this._helpWindow ? this._helpWindow._text : ""
        }
    };
    return state;
};

CY_Scene_Battle.prototype.restoreBattleState = function (state) {
    // Helper to Restore Selection
    const restore = (w, s) => {
        if (!w || !s) return;
        if (s.visible) w.show(); else w.hide();
        if (s.active) {
            w.activate();
            w.select(s.index);
        } else {
            w.deactivate();
        }
    };

    // 0. Log, Status, Help
    if (this._logWindow) {
        if (state.logWnd.visible) this._logWindow.show(); else this._logWindow.hide();
        // Log window might need specific methods to restore lines but that's complex. 
        // Usually it clears on creation. We might accept it being empty.
    }

    if (this._statusWindow) {
        if (state.statusWnd.visible) this._statusWindow.show(); else this._statusWindow.hide();
        this._statusWindow.refresh();
    }

    if (this._helpWindow) {
        if (state.helpWnd.visible) this._helpWindow.show(); else this._helpWindow.hide();
        if (state.helpWnd.text) this._helpWindow.setText(state.helpWnd.text);
    }

    // 1. Party Command
    // Explicitly setup if it was active? Window_PartyCommand doesn't have setup, just start/open.
    restore(this._partyCommandWindow, state.partyCmd);
    if (state.partyCmd.active) {
        // Just calling activate/select might be enough, but ensure it's open
        this._partyCommandWindow.open();
    }

    // 2. Actor Command
    // If we have an actor, we MUST setup the window so it knows who it's for.
    if (state.actorCmd.actor) {
        this._actorCommandWindow.setup(state.actorCmd.actor);
    }
    restore(this._actorCommandWindow, state.actorCmd);


    // 3. Enemy Window
    restore(this._enemyWindow, state.enemyWnd);

    // 4. Sub-Windows (Skill, Item, Actor)
    // Restore context for Skill Window
    if (state.skillWnd.active || state.skillWnd.visible) {
        if (state.actorCmd.actor) {
            this._skillWindow.setActor(state.actorCmd.actor);
            // We assume stypeId was set. Attempt to retrieve from actor or last command?
            // If actor command window is active/setup, currentExt() might suffice only if we selected 'Skill'.
            // If we are IN skill window, actor command is hidden/inactive but its index might still point to 'Skill'.
            if (this._actorCommandWindow) {
                this._skillWindow.setStypeId(this._actorCommandWindow.currentExt());
            }
            this._skillWindow.refresh();
        }
        restore(this._skillWindow, state.skillWnd);
    }

    if (state.itemWnd.active || state.itemWnd.visible) {
        this._itemWindow.refresh();
        restore(this._itemWindow, state.itemWnd);
    }

    if (state.actorWnd.active || state.actorWnd.visible) {
        this._actorWindow.refresh();
        restore(this._actorWindow, state.actorWnd);
    }
};

CY_Scene_Battle.prototype.create = function () {
    Scene_Battle.prototype.create.call(this);
};

CY_Scene_Battle.prototype.start = function () {
    Scene_Battle.prototype.start.call(this);
};

CY_Scene_Battle.prototype.createSpriteset = function () {
    this._spriteset = new CY_Spriteset_Battle();
    this.addChild(this._spriteset);
};

// Override Window Creation to use customized windows
CY_Scene_Battle.prototype.createAllWindows = function () {
    this.createLogWindow();
    this.createBattleHUD(); // New Static HUD
    // Assist
    this.createAssistWindow();
    this.createStatusWindow();
    this.createPartyCommandWindow();
    this.createActorCommandWindow();
    this.createHelpWindow();
    this.createSkillWindow();
    this.createItemWindow();
    this.createActorWindow();
    this.createEnemyWindow();
    this.createMessageWindow();
    this.createScrollTextWindow();
    this.createButtons(); // From CorruptBattleLine
};

CY_Scene_Battle.prototype.createAssistWindow = function () {
    this._assistWindow = new CY_Window_AssistCommands();
    this._assistWindow.setHandler('cancel', this.onAssistCancel.bind(this));
    this._assistWindow.setHandler('assist1', this.onAssistOk.bind(this));
    this._assistWindow.setHandler('assist2', this.onAssistOk.bind(this));
    this._assistWindow.setHandler('assist3', this.onAssistOk.bind(this));
    this.addWindow(this._assistWindow);
};

CY_Scene_Battle.prototype.commandAssist = function () {
    this._assistWindow.refresh();
    this._assistWindow.show();
    this._assistWindow.open();
    this._assistWindow.activate();
    this._assistWindow.select(0); // Select 'Close' by default
};

CY_Scene_Battle.prototype.onAssistCancel = function () {
    this._assistWindow.close();
    this._actorCommandWindow.activate();
};

CY_Scene_Battle.prototype.onAssistOk = function () {
    console.log("Assist Used!");
    this._assistWindow.close();
    this._actorCommandWindow.activate();
};

CY_Scene_Battle.prototype.createBattleHUD = function () {
    // HUD takes up bottom 220px (placeholder size)
    const h = 220;
    const w = Graphics.boxWidth;
    const x = 0;
    const y = Graphics.boxHeight - h;

    this._battleHUDWindow = new CY_Window_BattleHUD(x, y, w, h);
    this.addWindow(this._battleHUDWindow);
};

CY_Scene_Battle.prototype.createActorCommandWindow = function () {
    this._actorCommandWindow = new CY_Window_ActorCommand();
    this._actorCommandWindow.setHandler('attack', this.commandAttack.bind(this));
    this._actorCommandWindow.setHandler('skill', this.commandSkill.bind(this));
    this._actorCommandWindow.setHandler('guard', this.commandGuard.bind(this));
    this._actorCommandWindow.setHandler('item', this.commandItem.bind(this));
    this._actorCommandWindow.setHandler('assist', this.commandAssist.bind(this)); // Changed from assist to tactic
    this._actorCommandWindow.setHandler('tactic', this.commandAssist.bind(this)); // Changed from assist to tactic
    this._actorCommandWindow.setHandler('cancel', this.selectPreviousCommand.bind(this));
    this.addWindow(this._actorCommandWindow);
};

// Specific Layout overrides
CY_Scene_Battle.prototype.enemyWindowRect = function () {
    const ww = Graphics.boxWidth * 0.65;
    const wx = Graphics.boxWidth - ww - 96;
    const wh = this.windowAreaHeight();
    const wy = 0;
    return new Rectangle(wx, wy, ww, wh);
};

CY_Scene_Battle.prototype.actorCommandWindowRect = function () {
    // Relying on CY_Window_ActorCommand sizing
    const rows = 1;
    const ww = 96 * 5 + 32; // Approx
    const wh = 96 * rows + 32;
    const wx = 0;
    const wy = Graphics.boxHeight - wh;
    return new Rectangle(wx, wy, ww, wh);
};

CY_Scene_Battle.prototype.buttonY = function () {
    const offsetY = Math.floor((this.buttonAreaHeight() - 48) / 2);
    return offsetY;
};

CY_Scene_Battle.prototype.createButtons = function () {
    if (ConfigManager.touchUI) {
        this.createCancelButton();
        this.createPauseButton();
    }
};

CY_Scene_Battle.prototype.createCancelButton = function () {
    this._cancelButton = new Sprite_Button("cancel");
    this._cancelButton.x = Graphics.boxWidth - this._cancelButton.width - 4;
    this._cancelButton.y = this.buttonY();
    this.addWindow(this._cancelButton);
};

CY_Scene_Battle.prototype.createPauseButton = function () {
    this._menuButton = new Sprite_Button("menu");
    this._menuButton.x = this._cancelButton.x - this._cancelButton.width - this._menuButton.width - 8;
    this._menuButton.y = this.buttonY();
    this._menuButton.visible = true;
    this.addWindow(this._menuButton);
};

// Make default status window invisible as per CorruptBattleLine
// We need to patch Window_BattleStatus or just change it here?
// Reference line 323 in CorruptBattleLine: Window_BattleStatus.prototype.initialize overridden.
// Since this is a core class, and we are in a scene, we could subclass Window_BattleStatus as CY_Window_BattleStatus?
// But Scene_Battle.createStatusWindow uses Window_BattleStatus.
// I'll subclass it here locally or in separate file.
// Creating CY_Window_BattleStatus to keep it clean.

CY_Scene_Battle.prototype.createStatusWindow = function () {
    this._statusWindow = new CY_Window_BattleStatus();
    this.addWindow(this._statusWindow);
};

// -----------------------------------------------------------------------------
// CY_Window_BattleStatus
// -----------------------------------------------------------------------------
function CY_Window_BattleStatus() {
    this.initialize.apply(this, arguments);
}
CY_Window_BattleStatus.prototype = Object.create(Window_BattleStatus.prototype);
CY_Window_BattleStatus.prototype.constructor = CY_Window_BattleStatus;

CY_Window_BattleStatus.prototype.initialize = function () {
    Window_BattleStatus.prototype.initialize.call(this);
    this.hide();
    this.backOpacity = 0;
};
// Disable drawing
CY_Window_BattleStatus.prototype.drawRect = function () { };
CY_Window_BattleStatus.prototype.drawShape = function () { };
CY_Window_BattleStatus.prototype.drawItemBackground = function () { };
CY_Window_BattleStatus.prototype.drawBackgroundRect = function () { };
CY_Window_BattleStatus.prototype.drawItem = function () { };

CY_Scene_Battle.prototype.createEnemyWindow = function () {
    this._enemyWindow = new CY_Window_BattleEnemy(0, 0); // Position at Top (y=0)
    // Center it or Full Width? 
    // Default Window_BattleEnemy uses Graphics.boxWidth - 192.
    // Let's center it at the top.
    this._enemyWindow.x = (Graphics.boxWidth - this._enemyWindow.width) / 2;

    this._enemyWindow.setHandler('ok', this.onEnemyOk.bind(this));
    this._enemyWindow.setHandler('cancel', this.onEnemyCancel.bind(this));
    this.addWindow(this._enemyWindow);
};

// -----------------------------------------------------------------------------
// CY_Window_BattleEnemy
// -----------------------------------------------------------------------------
function CY_Window_BattleEnemy() {
    this.initialize.apply(this, arguments);
}
CY_Window_BattleEnemy.prototype = Object.create(Window_BattleEnemy.prototype);
CY_Window_BattleEnemy.prototype.constructor = CY_Window_BattleEnemy;

CY_Window_BattleEnemy.prototype.initialize = function (x, y) {
    Window_BattleEnemy.prototype.initialize.call(this, x, y);
    // Explicitly set frame/refresh if needed, but standard init handles it.
};

CY_Window_BattleEnemy.prototype.windowWidth = function () {
    // Make it wider if it's at the top?
    return Graphics.boxWidth;
};

CY_Window_BattleEnemy.prototype.maxCols = function () {
    return 3; // Keep 3 columns
};

CY_Window_BattleEnemy.prototype.numVisibleRows = function () {
    return 1; // Reduce height to 1 row
};

CY_Window_BattleEnemy.prototype.drawBackgroundRect = function (rect) {
    // Keep transparent or default?
    // User requested "size too large", maybe wants minimal look.
    // We previously had empty drawBackgroundRect, let's keep it empty for transparency
    // or call super if they want a window.
    // If "too large height", maybe simply reducing rows is enough.
    // Leaving it empty (transparent) as per previous snippet.
};
CY_Window_BattleEnemy.prototype._refreshBack = function () { };
CY_Window_BattleEnemy.prototype._refreshFrame = function () { };
CY_Window_BattleEnemy.prototype.createCancelButton = function () { };

// Override to include Assist Window
CY_Scene_Battle.prototype.isAnyInputWindowActive = function () {
    return (this._partyCommandWindow.active ||
        this._actorCommandWindow.active ||
        this._skillWindow.active ||
        this._itemWindow.active ||
        this._actorWindow.active ||
        this._enemyWindow.active ||
        (this._assistWindow && this._assistWindow.active)); // Added Assist Window
};


//-----------------------------------------------------------------------------

//=============================================================================
// CY_Main.js
//=============================================================================


if (typeof globalThis === 'undefined') {
    var globalThis = window;
}

const CY_Main = {};
globalThis.CY_Main = CY_Main;

// let parameters = window.parameters || undefined;

CY_Main.Parameters = {
    enableCyberpunkTitle: parameters ? parameters['enableCyberpunkTitle'] !== 'false' : true,
    enableCyberpunkOptions: parameters ? parameters['enableCyberpunkOptions'] === 'true' : false,
    titleLogoX: parameters ?  Number(parameters['titleLogoX'] || 80) : 80,
    titleLogoY: parameters ? Number(parameters['titleLogoY'] || -150) : -150,
    commandWindowX: parameters ? Number(parameters['commandWindowX'] || 80) : 80
};

//=========================================================================
// Scene_Title Override
// Requirement 10.1, 10.2, 10.3: Override without modifying core files
//=========================================================================

if (CY_Main.Parameters.enableCyberpunkTitle) {
    /**
     * Store reference to original Scene_Title for fallback
     */
    const _Original_Scene_Title = Scene_Title;
    
    /**
     * Override Scene_Title constructor to use CY_Scene_Title
     * This replaces the default title screen with the Cyberpunk version
     */
    Scene_Title = function() {
        this.initialize.apply(this, arguments);
    };
    
    // Copy prototype from CY_Scene_Title
    Scene_Title.prototype = Object.create(CY_Scene_Title.prototype);
    Scene_Title.prototype.constructor = Scene_Title;
    
    /**
     * Initialize using CY_Scene_Title's initialization
     */
    Scene_Title.prototype.initialize = function() {
        CY_Scene_Title.prototype.initialize.call(this);
    };
    
    // Copy all methods from CY_Scene_Title to Scene_Title
    Object.keys(CY_Scene_Title.prototype).forEach(function(method) {
        Scene_Title.prototype[method] = CY_Scene_Title.prototype[method];
    });
    
    /**
     * Apply custom positioning from plugin parameters
     */
    const _CY_Scene_Title_createLogo = Scene_Title.prototype.createLogo;
    Scene_Title.prototype.createLogo = function() {
        _CY_Scene_Title_createLogo.call(this);
        // Apply custom positioning from parameters
        this._logoSprite.x = CY_Main.Parameters.titleLogoX;
        this._logoSprite.y = Math.floor(Graphics.boxHeight / 2) + CY_Main.Parameters.titleLogoY;
    };
    
    const _CY_Scene_Title_createCommandWindow = Scene_Title.prototype.createCommandWindow;
    Scene_Title.prototype.createCommandWindow = function() {
        _CY_Scene_Title_createCommandWindow.call(this);
        // Apply custom positioning from parameters
        this._commandWindow.x = CY_Main.Parameters.commandWindowX;
    };
}

//=========================================================================
// Scene_Options Override
// Requirement 10.1, 10.2, 10.3: Override without modifying core files
//=========================================================================

if (CY_Main.Parameters.enableCyberpunkOptions) {
    /**
     * Store reference to original Scene_Options for fallback
     */
    const _Original_Scene_Options = Scene_Options;
    
    /**
     * Override Scene_Options constructor to use CY_Scene_Options
     * This replaces the default options menu with the Cyberpunk version
     */
    Scene_Options = function() {
        this.initialize.apply(this, arguments);
    };
    
    // Copy prototype from CY_Scene_Options
    Scene_Options.prototype = Object.create(CY_Scene_Options.prototype);
    Scene_Options.prototype.constructor = Scene_Options;
    
    /**
     * Initialize using CY_Scene_Options's initialization
     */
    Scene_Options.prototype.initialize = function() {
        CY_Scene_Options.prototype.initialize.call(this);
    };
    
    // Copy all methods from CY_Scene_Options to Scene_Options
    Object.keys(CY_Scene_Options.prototype).forEach(function(method) {
        Scene_Options.prototype[method] = CY_Scene_Options.prototype[method];
    });
}

//=========================================================================
// Expose CY_Main globally for other plugins to access parameters
//=========================================================================

globalThis.CY_Main = CY_Main;

CY_Main.makeTextSprite = function(text, x, y, w, h, opt) {
  opt = opt || {};
  w = w || 200;
  h = h || 48;

  var spr = new Sprite(new Bitmap(w, h));
  spr.x = x || 0;
  spr.y = y || 0;

  var bmp = spr.bitmap;
  bmp.fontFace = opt.fontFace || 'GameFont';
  bmp.fontSize = opt.fontSize || 20;
  bmp.textColor = opt.textColor || '#ffffff';
  bmp.outlineColor = opt.outlineColor || 'rgba(0,0,0,0.6)';
  bmp.outlineWidth = opt.outlineWidth != null ? opt.outlineWidth : 4;

  bmp.clear();
  bmp.drawText(text, 0, 0, w, h, opt.align || 'left');

  // store a redraw method for later updates
  spr.setText = function(newText) {
    bmp.clear();
    bmp.drawText(newText, 0, 0, w, h, opt.align || 'left');
  };

  return spr;
}


//-----------------------------------------------------------------------------

  console.log(
    "[CY_UI] UI Mod loaded !"
  );
})();


//-----------------------------------------------------------------------------
