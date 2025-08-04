# Dynamic Interactive Fiction Engine

A flexible interactive fiction engine that supports multiple storylines loaded from JSON data.

## Features

- **Multiple Storylines**: Choose between different adventures with unique characters, settings, and mechanics
- **Dynamic Text**: Story text that changes based on player choices and flags
- **Character Stats**: Health, mana, stamina system with equipment bonuses
- **Inventory System**: Collect and use items throughout your adventure
- **Skill Checks**: Dice-based challenges that affect story outcomes
- **Progress Tracking**: Visual progress bar showing story completion

## Current Storylines

### The Crystal Depths
- **Character**: Kael the Explorer
- **Setting**: Ancient crystal caves
- **Focus**: Combat and magic system
- **Starting Equipment**: Rusty Sword, Leather Vest

### The Enchanted Forest
- **Character**: Aria the Ranger
- **Setting**: Mystical woodland
- **Focus**: Archery and nature magic
- **Starting Equipment**: Elven Bow, Forest Cloak

## How to Add New Storylines

1. **Edit data.json**: Add a new storyline object under the `storylines` key
2. **Update HTML**: Add a new storyline option in the selector (optional)

### Storyline Structure

```json
{
  "storylines": {
    "your_storyline_id": {
      "title": "Your Story Title",
      "characterName": "Character Name",
      "initialStats": {
        "health": 100,
        "maxHealth": 100,
        "mana": 50,
        "maxMana": 50,
        "stamina": 75,
        "maxStamina": 75,
        "attack": 5,
        "defense": 3
      },
      "initialInventory": ["🗡️", "🧪", "🍞"],
      "initialEquipment": {
        "weapon": { "name": "Weapon Name", "bonus": 2, "icon": "🗡️" },
        "armor": { "name": "Armor Name", "bonus": 1, "icon": "🛡️" }
      },
      "scenes": [
        {
          "id": 0,
          "text": "Your opening scene text...",
          "choices": [
            {
              "text": "Choice description",
              "requirements": { "mana": 15 },
              "effects": { "mana": -15, "flags": ["choice_made"] },
              "nextScene": 1,
              "skillCheck": { "stat": "mana", "difficulty": 20 }
            }
          ]
        }
      ]
    }
  }
}
```

### Dynamic Text

For scenes with text that changes based on player flags:

```json
{
  "id": 1,
  "text": "dynamic:flag_name",
  "dynamicText": {
    "flag_name": "Text to show when flag is present"
  }
}
```

### Choice Effects

- **Stats**: Modify player stats (health, mana, stamina)
- **Flags**: Set story flags for dynamic content
- **Inventory**: Add/remove items (use "-🧪" to remove items)

### Requirements

- **Stats**: Require minimum stat values
- **Inventory**: Require specific items

### Skill Checks

- **stat**: Which stat to use for the check
- **difficulty**: Target number to beat (stat + random(1-20))

## Running the Game

Simply open `index.html` in a web browser. The game will:

1. Show the storyline selector
2. Load the chosen storyline from `data.json`
3. Initialize the game with storyline-specific data
4. Allow switching between storylines via the back button

## File Structure

- `index.html` - Main game interface
- `script.js` - Game engine and logic
- `styles.css` - Visual styling
- `data.json` - Storyline data
- `README.md` - This documentation

## Adding Storyline Options to the Selector

To add a new storyline option to the HTML selector, edit the `.storyline-options` section in `index.html`:

```html
<div class="storyline-option" data-storyline="your_storyline_id">
    <h3>Your Story Title</h3>
    <p>Description of your storyline...</p>
    <div class="storyline-stats">
        <span>🎯 Focus Area</span>
        <span>⚡ Special Feature</span>
        <span>🌍 Setting</span>
    </div>
</div>
```

The engine will automatically handle loading any storyline defined in `data.json`, even if it's not listed in the HTML selector.
