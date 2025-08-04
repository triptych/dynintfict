class InteractiveFiction {
    constructor(storylineId = 'crystal_depths') {
        this.storylineId = storylineId;
        this.storylineData = null;
        this.gameState = {
            currentScene: 0,
            storyProgress: 0,
            playerStats: {},
            inventory: [],
            equippedWeapon: null,
            equippedArmor: null,
            flags: new Set(),
            encounterHistory: []
        };

        this.loadStoryline().then(() => {
            this.init();
        });
    }

    async loadStoryline() {
        try {
            const response = await fetch('data.json');
            const data = await response.json();

            if (!data.storylines[this.storylineId]) {
                throw new Error(`Storyline '${this.storylineId}' not found`);
            }

            this.storylineData = data.storylines[this.storylineId];
            this.initializeGameState();
        } catch (error) {
            console.error('Error loading storyline:', error);
            // Fallback to default storyline data if loading fails
            this.loadDefaultStoryline();
        }
    }

    initializeGameState() {
        const storyline = this.storylineData;

        // Initialize player stats
        this.gameState.playerStats = { ...storyline.initialStats };

        // Initialize inventory
        this.gameState.inventory = [...storyline.initialInventory];

        // Initialize equipment
        this.gameState.equippedWeapon = { ...storyline.initialEquipment.weapon };
        this.gameState.equippedArmor = { ...storyline.initialEquipment.armor };

        // Update page title and character name
        document.title = storyline.title + ' - Interactive Fiction';
        document.getElementById('characterName').textContent = storyline.characterName;
    }

    loadDefaultStoryline() {
        // Fallback storyline data
        this.storylineData = {
            title: "The Crystal Depths",
            characterName: "Kael the Explorer",
            initialStats: {
                health: 100,
                maxHealth: 100,
                mana: 50,
                maxMana: 50,
                stamina: 75,
                maxStamina: 75,
                attack: 5,
                defense: 3
            },
            initialInventory: ['🗡️', '🧪', '🍞'],
            initialEquipment: {
                weapon: { name: 'Rusty Sword', bonus: 2, icon: '🗡️' },
                armor: { name: 'Leather Vest', bonus: 1, icon: '🛡️' }
            },
            scenes: [
                {
                    id: 0,
                    text: "The ancient crystal caves stretch endlessly before you, their walls pulsing with an otherworldly blue light. Your torch flickers nervously as you hear distant echoes of something moving in the depths. The map in your hand shows three possible paths deeper into the mountain.",
                    choices: [
                        {
                            text: "Take the narrow left passage that glows brighter",
                            requirements: null,
                            effects: { stamina: -10, flags: ['chose_light'] },
                            nextScene: 1,
                            skillCheck: null
                        }
                    ]
                }
            ]
        };

        this.initializeGameState();
        this.init();
    }

    init() {
        this.updateDisplay();
        this.loadScene(0);
        this.renderInventory();
        this.updateEquipment();
    }

    loadScene(sceneId) {
        const scene = this.storylineData.scenes.find(s => s.id === sceneId);
        if (!scene) return;

        this.gameState.currentScene = sceneId;
        this.gameState.storyProgress = Math.min(100, (sceneId / this.storylineData.scenes.length) * 100);

        // Handle dynamic text generation
        let storyText = scene.text;
        if (scene.text.startsWith('dynamic:')) {
            const flagKey = scene.text.replace('dynamic:', '');
            if (scene.dynamicText && scene.dynamicText[flagKey] && this.gameState.flags.has(flagKey)) {
                storyText = scene.dynamicText[flagKey];
            } else {
                storyText = "The story continues...";
            }
        }

        this.typewriterEffect(storyText);
        this.renderChoices(scene.choices);
        this.updateProgressBar();
    }

    updateEquipment() {
        const weaponElement = document.getElementById('equippedWeapon');
        const armorElement = document.getElementById('equippedArmor');

        if (weaponElement && this.gameState.equippedWeapon) {
            weaponElement.textContent = `${this.gameState.equippedWeapon.name} (+${this.gameState.equippedWeapon.bonus} ATK)`;
        }

        if (armorElement && this.gameState.equippedArmor) {
            armorElement.textContent = `${this.gameState.equippedArmor.name} (+${this.gameState.equippedArmor.bonus} DEF)`;
        }
    }

    typewriterEffect(text) {
        const storyElement = document.getElementById('storyText');
        storyElement.innerHTML = '';

        let index = 0;
        const interval = setInterval(() => {
            storyElement.innerHTML = text.substring(0, index + 1);
            index++;

            if (index >= text.length) {
                clearInterval(interval);
            }
        }, 30);
    }

    renderChoices(choices) {
        const choicesElement = document.getElementById('choices');
        choicesElement.innerHTML = '';

        choices.forEach((choice, index) => {
            const button = document.createElement('button');
            button.className = 'choice-btn';
            button.innerHTML = choice.text;

            // Check requirements
            const canUse = this.checkRequirements(choice.requirements);

            if (!canUse.valid) {
                button.disabled = true;
                const requirement = document.createElement('div');
                requirement.className = 'choice-requirement';
                requirement.textContent = canUse.reason;
                button.appendChild(requirement);
            }

            button.addEventListener('click', () => {
                if (canUse.valid) {
                    this.makeChoice(choice);
                }
            });

            choicesElement.appendChild(button);
        });
    }

    checkRequirements(requirements) {
        if (!requirements) return { valid: true };

        for (const [stat, value] of Object.entries(requirements)) {
            if (stat === 'inventory') {
                if (!this.gameState.inventory.includes(value)) {
                    return { valid: false, reason: `Requires: ${value}` };
                }
            } else if (this.gameState.playerStats[stat] < value) {
                return { valid: false, reason: `Requires ${value} ${stat.toUpperCase()}` };
            }
        }

        return { valid: true };
    }

    makeChoice(choice) {
        // Apply effects
        this.applyEffects(choice.effects);

        // Perform skill check if required
        if (choice.skillCheck) {
            this.performSkillCheck(choice.skillCheck);
        }

        // Add to encounter history for dynamic responses
        this.gameState.encounterHistory.push({
            scene: this.gameState.currentScene,
            choice: choice.text,
            timestamp: Date.now()
        });

        // Load next scene
        setTimeout(() => {
            this.loadScene(choice.nextScene);
        }, 1000);
    }

    applyEffects(effects) {
        if (!effects) return;

        for (const [key, value] of Object.entries(effects)) {
            if (key === 'flags') {
                value.forEach(flag => this.gameState.flags.add(flag));
            } else if (key === 'inventory') {
                value.forEach(item => {
                    if (item.startsWith('-')) {
                        const itemToRemove = item.substring(1);
                        const index = this.gameState.inventory.indexOf(itemToRemove);
                        if (index > -1) {
                            this.gameState.inventory.splice(index, 1);
                        }
                    } else {
                        this.gameState.inventory.push(item);
                    }
                });
                this.renderInventory();
            } else if (this.gameState.playerStats.hasOwnProperty(key)) {
                this.gameState.playerStats[key] = Math.max(0,
                    Math.min(this.gameState.playerStats[key] + value,
                            this.gameState.playerStats[`max${key.charAt(0).toUpperCase() + key.slice(1)}`] || 999));

                this.showFloatingText(value > 0 ? `+${value}` : `${value}`, key);
                this.updateDisplay();
            }
        }
    }

    performSkillCheck(skillCheck) {
        const { stat, difficulty } = skillCheck;
        const playerStat = this.gameState.playerStats[stat];
        const roll = Math.random() * 20 + playerStat;

        const success = roll >= difficulty;
        const message = success ?
            `Skill check passed! (${Math.floor(roll)} vs ${difficulty})` :
            `Skill check failed. (${Math.floor(roll)} vs ${difficulty})`;

        this.showNotification(message);

        return success;
    }

    showFloatingText(text, type) {
        const statsPanel = document.querySelector('.stats-panel');
        const floatingText = document.createElement('div');
        floatingText.className = 'floating-text';
        floatingText.textContent = text;

        const colors = {
            health: '#ff6b6b',
            mana: '#4ecdc4',
            stamina: '#feca57'
        };

        floatingText.style.color = colors[type] || '#64ffda';
        floatingText.style.left = Math.random() * 100 + 'px';
        floatingText.style.top = Math.random() * 100 + 'px';

        statsPanel.appendChild(floatingText);

        setTimeout(() => {
            floatingText.remove();
        }, 2000);
    }

    showNotification(message) {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    renderInventory() {
        const inventoryGrid = document.getElementById('inventoryGrid');
        inventoryGrid.innerHTML = '';

        // Create 9 slots
        for (let i = 0; i < 9; i++) {
            const slot = document.createElement('div');
            slot.className = 'inventory-slot';

            if (this.gameState.inventory[i]) {
                slot.textContent = this.gameState.inventory[i];
                slot.addEventListener('click', () => {
                    this.useItem(this.gameState.inventory[i], i);
                });
            }

            inventoryGrid.appendChild(slot);
        }
    }

    useItem(item, index) {
        switch(item) {
            case '🧪':
                this.gameState.playerStats.health = Math.min(
                    this.gameState.playerStats.health + 25,
                    this.gameState.playerStats.maxHealth
                );
                this.gameState.inventory.splice(index, 1);
                this.showNotification('Used Health Potion! +25 HP');
                break;
            case '🍞':
                this.gameState.playerStats.stamina = Math.min(
                    this.gameState.playerStats.stamina + 20,
                    this.gameState.playerStats.maxStamina
                );
                this.gameState.inventory.splice(index, 1);
                this.showNotification('Ate Bread! +20 Stamina');
                break;
            case '💎':
                this.showNotification('A mysterious crystal. It seems valuable...');
                break;
            default:
                this.showNotification(`You examine the ${item}`);
        }

        this.updateDisplay();
        this.renderInventory();
    }

    updateDisplay() {
        const { playerStats } = this.gameState;

        // Update health
        document.getElementById('healthValue').textContent =
            `${playerStats.health}/${playerStats.maxHealth}`;
        document.getElementById('healthBar').style.width =
            `${(playerStats.health / playerStats.maxHealth) * 100}%`;

        // Update mana
        document.getElementById('manaValue').textContent =
            `${playerStats.mana}/${playerStats.maxMana}`;
        document.getElementById('manaBar').style.width =
            `${(playerStats.mana / playerStats.maxMana) * 100}%`;

        // Update stamina
        document.getElementById('staminaValue').textContent =
            `${playerStats.stamina}/${playerStats.maxStamina}`;
        document.getElementById('staminaBar').style.width =
            `${(playerStats.stamina / playerStats.maxStamina) * 100}%`;
    }

    updateProgressBar() {
        document.getElementById('progressFill').style.width =
            `${this.gameState.storyProgress}%`;
    }
}

// Initialize the game
window.addEventListener('DOMContentLoaded', () => {
    initializeStorylineSelector();
});

function initializeStorylineSelector() {
    const storylineOptions = document.querySelectorAll('.storyline-option');
    const backButton = document.getElementById('backToSelector');

    storylineOptions.forEach(option => {
        option.addEventListener('click', () => {
            const storylineId = option.getAttribute('data-storyline');
            startStoryline(storylineId);
        });
    });

    if (backButton) {
        backButton.addEventListener('click', () => {
            showStorylineSelector();
        });
    }
}

function startStoryline(storylineId) {
    // Hide selector and show game
    document.getElementById('storylineSelector').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'grid';

    // Initialize the game with selected storyline
    new InteractiveFiction(storylineId);
}

function showStorylineSelector() {
    // Show selector and hide game
    document.getElementById('storylineSelector').style.display = 'flex';
    document.getElementById('gameContainer').style.display = 'none';

    // Reset page title
    document.title = 'Interactive Fiction - Choose Your Adventure';
}
