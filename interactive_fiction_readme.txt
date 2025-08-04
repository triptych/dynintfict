DYNAMIC INTERACTIVE FICTION ENGINE - README
=============================================

OVERVIEW
--------
This is a vanilla HTML/CSS/JS interactive fiction engine that combines traditional 
branching narratives with RPG mechanics. The system uses a "Story Anchoring" approach 
where the core narrative beats remain fixed, but player choices, stats, and inventory 
dynamically affect how these story moments are experienced.

KEY ARCHITECTURAL CONCEPTS
--------------------------

1. STORY ANCHORING SYSTEM
   - Fixed story beats ensure narrative coherence and pacing
   - Dynamic text generation adapts content based on player state
   - Choice consequences affect story presentation, not story structure
   - Maintains authorial control while providing player agency

2. STATE-DRIVEN NARRATIVE
   - All story content can reference current game state
   - Flags system tracks player decisions across scenes
   - Encounter history enables contextual storytelling
   - Stats influence available choices and story outcomes

CODE STRUCTURE
--------------

HTML STRUCTURE:
- Two-column layout: story panel + stats panel
- Story panel contains dynamic text and choice buttons
- Stats panel shows character info, inventory, and progress
- Notification system for real-time feedback

CSS DESIGN:
- Modern glassmorphism aesthetic with backdrop filters
- Smooth animations and transitions throughout
- Responsive grid layout adapts to screen size
- Dynamic visual feedback for all interactive elements

JAVASCRIPT ARCHITECTURE:

Main Class: InteractiveFiction
├── gameState (object) - Central state management
├── storyBeats (array) - Scene definitions with choices
├── init() - Initialize game systems
├── loadScene() - Display scene content and choices
├── makeChoice() - Process player decisions
├── applyEffects() - Modify game state
├── performSkillCheck() - Handle dice roll mechanics
└── Various UI update methods

CORE SYSTEMS BREAKDOWN
----------------------

1. GAME STATE MANAGEMENT
   gameState = {
     currentScene: number - Current story beat ID
     storyProgress: number - Completion percentage (0-100)
     playerStats: object - Health, mana, stamina, attack, defense
     inventory: array - Items as emoji strings
     equippedWeapon/Armor: objects - Current equipment
     flags: Set - Tracks player decisions and achievements
     encounterHistory: array - Log of all player choices
   }

2. STORY BEAT STRUCTURE
   Each scene contains:
   - id: unique identifier
   - text: story content (string or function for dynamic generation)
   - choices: array of choice objects with requirements/effects

3. CHOICE SYSTEM
   Each choice can have:
   - text: display text for the choice button
   - requirements: stat/inventory requirements to enable choice
   - effects: modifications to apply when chosen
   - nextScene: which scene to load next
   - skillCheck: optional dice roll challenge

4. REQUIREMENTS SYSTEM
   Choices can be gated by:
   - Stat minimums (health: 20, mana: 15, etc.)
   - Inventory items (must have specific items)
   - Flag states (previous decisions)
   - Combination requirements

5. EFFECTS SYSTEM
   Choices can modify:
   - Player stats (health: -10, mana: +5)
   - Inventory (add/remove items)
   - Flags (mark decisions made)
   - Equipment changes

6. SKILL CHECK SYSTEM
   - Combines player stat + random roll (0-20)
   - Success if total >= difficulty number
   - Provides feedback on success/failure
   - Can modify story outcomes

DYNAMIC TEXT GENERATION
-----------------------
The generateDynamicText() method demonstrates how to create adaptive content:

1. Check current game state (flags, stats, inventory)
2. Generate appropriate text variations
3. Reference previous player decisions
4. Maintain narrative consistency while adding personalization

Example:
if (flags.has('chose_darkness')) {
  return "The dark tunnel opens into a vast cavern where shadows dance...";
}

This allows the same story beat to feel different based on how the player arrived there.

EXTENDING THE SYSTEM
--------------------

ADDING NEW SCENES:
1. Add new object to storyBeats array with unique id
2. Define text content (static string or dynamic function)
3. Create choices array with appropriate options
4. Link from existing scenes via nextScene properties

ADDING NEW MECHANICS:
1. Extend gameState object with new properties
2. Add UI elements in HTML for new features
3. Create update methods for new systems
4. Reference new mechanics in choice requirements/effects

ADDING NEW STATS:
1. Add to playerStats object in gameState
2. Add corresponding maxStat property if applicable
3. Create UI display elements and update methods
4. Reference in choice requirements and skill checks

CUSTOMIZATION EXAMPLES
----------------------

NEW STAT EXAMPLE:
// Add to gameState.playerStats
luck: 10,
maxLuck: 20

// Add UI display
<div class="stat-bar">
  <div class="stat-label">
    <span>Luck</span>
    <span id="luckValue">10/20</span>
  </div>
  <div class="stat-progress">
    <div id="luckBar" class="stat-fill luck-fill" style="width: 50%"></div>
  </div>
</div>

// Add to updateDisplay() method
document.getElementById('luckValue').textContent = 
  `${playerStats.luck}/${playerStats.maxLuck}`;
document.getElementById('luckBar').style.width = 
  `${(playerStats.luck / playerStats.maxLuck) * 100}%`;

NEW CHOICE TYPE EXAMPLE:
{
  text: "Attempt to pick the lock",
  requirements: { luck: 15 },
  effects: { luck: -5, flags: ['picked_lock'] },
  nextScene: 11,
  skillCheck: { stat: 'luck', difficulty: 18 }
}

PERFORMANCE CONSIDERATIONS
--------------------------
- State updates are batched to avoid excessive DOM manipulation
- Animations use CSS transforms for GPU acceleration
- Event listeners are properly managed to prevent memory leaks
- Inventory rendering is optimized with slot-based system

BROWSER COMPATIBILITY
--------------------
- Uses modern CSS (Grid, Flexbox, Backdrop Filter)
- JavaScript ES6+ features (Classes, Arrow Functions, Template Literals)
- Requires modern browser (Chrome 60+, Firefox 55+, Safari 10+)
- Mobile responsive design included

ACCESSIBILITY FEATURES
----------------------
- Semantic HTML structure
- Keyboard navigation support
- High contrast color schemes
- Screen reader friendly text
- Clear visual feedback for all interactions

FILE ORGANIZATION
-----------------
Single HTML file contains:
- HTML structure and layout
- CSS styling and animations
- JavaScript game logic and systems
- All game content and story data

This monolithic approach simplifies deployment while keeping the codebase 
manageable for small to medium-sized interactive fiction projects.

DESIGN PHILOSOPHY
-----------------
The engine prioritizes:
1. Narrative coherence over complete player freedom
2. Meaningful choices over numerous trivial ones
3. Visual polish and smooth user experience
4. Extensibility without complexity
5. Self-contained deployment

This creates interactive fiction that feels both authored and responsive,
providing the benefits of both traditional storytelling and game mechanics.

FUTURE ENHANCEMENT IDEAS
------------------------
- Save/load system using localStorage
- Multiple character classes with different starting stats
- Crafting system for combining inventory items
- Achievement system with unlock conditions
- Sound effects and background music
- Multiple story branches with different endings
- Multiplayer cooperative storytelling
- Visual novel style character portraits
- Mini-games integrated into story beats
- Procedural side quest generation