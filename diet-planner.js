// Diet Plan Generator - Core Functionality
class DietPlanGenerator {
    constructor() {
        this.currentMode = 'cutting';
        this.mealPlan = null;
        this.mealDatabase = this.initializeMealDatabase();
        this.initializeEventListeners();
        this.generateMealPlan();
    }

    initializeMealDatabase() {
        // Simplified meal database
        return {
            breakfast: [
                { name: 'Protein Oatmeal', calories: 380, protein: 32, carbs: 45, fats: 8, ingredients: ['1/2 cup oats', '1 scoop protein powder', '1 tbsp almond butter'] },
                { name: 'Greek Yogurt Bowl', calories: 320, protein: 28, carbs: 30, fats: 10, ingredients: ['1 cup Greek yogurt', '1/2 cup mixed berries', '1 tbsp honey'] }
            ],
            lunch: [
                { name: 'Grilled Chicken Salad', calories: 420, protein: 40, carbs: 20, fats: 22, ingredients: ['150g chicken breast', '2 cups mixed greens', '1/4 avocado'] },
                { name: 'Quinoa Bowl', calories: 450, protein: 22, carbs: 60, fats: 15, ingredients: ['1 cup cooked quinoa', '1/2 cup chickpeas', '1/2 cup roasted vegetables'] }
            ],
            dinner: [
                { name: 'Salmon with Sweet Potato', calories: 480, protein: 38, carbs: 45, fats: 18, ingredients: ['150g salmon fillet', '1 medium sweet potato', '1 cup steamed broccoli'] },
                { name: 'Vegetable Stir Fry', calories: 380, protein: 28, carbs: 35, fats: 16, ingredients: ['150g tofu', '2 cups mixed vegetables', '1/2 cup brown rice'] }
            ],
            snack: [
                { name: 'Protein Shake', calories: 220, protein: 25, carbs: 15, fats: 6, ingredients: ['1 scoop protein powder', '1 cup almond milk', '1/2 banana'] },
                { name: 'Almonds and Berries', calories: 200, protein: 6, carbs: 15, fats: 14, ingredients: ['1/4 cup almonds', '1/2 cup mixed berries'] }
            ]
        };
    }

    initializeEventListeners() {
        // Mode selection
        document.querySelectorAll('.mode-option').forEach(option => {
            option.addEventListener('click', () => this.selectMode(option));
        });

        // Generate new plan button
        document.getElementById('generate-plan-btn')?.addEventListener('click', () => this.generateMealPlan());

        // Grocery list button
        document.getElementById('export-grocery-btn')?.addEventListener('click', () => this.showGroceryList());

        // Close modal buttons
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => this.closeModals());
        });

        // Click outside modal to close
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModals();
            }
        });
    }

    selectMode(option) {
        document.querySelectorAll('.mode-option').forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        this.currentMode = option.getAttribute('data-mode');
        document.querySelector('.mode-name').textContent = this.currentMode.charAt(0).toUpperCase() + this.currentMode.slice(1);
        this.generateMealPlan();
    }

    generateMealPlan() {
        this.mealPlan = {
            breakfast: this.getRandomMeal('breakfast'),
            lunch: this.getRandomMeal('lunch'),
            dinner: this.getRandomMeal('dinner'),
            snack: this.getRandomMeal('snack')
        };
        this.updateMealPlanUI();
        this.updateMacroTotals();
    }

    getRandomMeal(mealType) {
        const meals = this.mealDatabase[mealType];
        return meals[Math.floor(Math.random() * meals.length)];
    }

    updateMealPlanUI() {
        const mealsContainer = document.querySelector('.meals-container');
        mealsContainer.innerHTML = '';
        
        Object.entries(this.mealPlan).forEach(([mealType, meal]) => {
            const mealCard = this.createMealCard(mealType, meal);
            mealsContainer.appendChild(mealCard);
        });
    }

    createMealCard(mealType, meal) {
        const card = document.createElement('div');
        card.className = 'meal-card';
        
        const formattedMealType = mealType.charAt(0).toUpperCase() + mealType.slice(1);
        const mealItemsHTML = meal.ingredients.map(ingredient => 
            `<li class="meal-item">${ingredient}</li>`
        ).join('');
        
        card.innerHTML = `
            <div class="meal-header">
                <h4>${formattedMealType}</h4>
            </div>
            <div class="meal-content">
                <h5>${meal.name}</h5>
                <div class="meal-macros">
                    <span>${meal.calories} cal • ${meal.protein}g protein</span>
                </div>
                <ul class="meal-items">${mealItemsHTML}</ul>
            </div>
        `;
        
        return card;
    }

    updateMacroTotals() {
        if (!this.mealPlan) return;
        
        const totals = { calories: 0, protein: 0, carbs: 0, fats: 0 };
        
        Object.values(this.mealPlan).forEach(meal => {
            totals.calories += meal.calories;
            totals.protein += meal.protein;
            totals.carbs += meal.carbs;
            totals.fats += meal.fats;
        });
        
        document.getElementById('total-calories').textContent = totals.calories;
        document.getElementById('protein-grams').textContent = `${Math.round(totals.protein)}g`;
        document.getElementById('carbs-grams').textContent = `${Math.round(totals.carbs)}g`;
        document.getElementById('fats-grams').textContent = `${Math.round(totals.fats)}g`;
    }

    showGroceryList() {
        if (!this.mealPlan) return;
        
        const groceryList = document.getElementById('grocery-list');
        groceryList.innerHTML = '';
        
        // Collect all ingredients
        const ingredients = [];
        Object.values(this.mealPlan).forEach(meal => {
            ingredients.push(...meal.ingredients);
        });
        
        // Display ingredients
        const list = document.createElement('ul');
        ingredients.forEach(ingredient => {
            const li = document.createElement('li');
            li.textContent = ingredient;
            list.appendChild(li);
        });
        
        groceryList.appendChild(list);
        document.getElementById('grocery-modal').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = 'auto';
    }
}

// Initialize the diet plan generator when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DietPlanGenerator();
});
