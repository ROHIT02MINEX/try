// DOM Elements
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');
const goalBtns = document.querySelectorAll('.goal-btn');
const calculateBtn = document.getElementById('calculate-btn');
const resultsPlaceholder = document.querySelector('.results-placeholder');
const resultsContent = document.querySelector('.results-content');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const dietTabs = document.querySelectorAll('.diet-tab');
const dietContents = document.querySelectorAll('.diet-content');
const addFoodBtn = document.getElementById('add-food-btn');
const foodEntries = document.getElementById('food-entries');
const foodNameInput = document.getElementById('food-name');
const caloriesInput = document.getElementById('calories-input');
const proteinInput = document.getElementById('protein-input');
const carbsInput = document.getElementById('carbs-input');
const fatsInput = document.getElementById('fats-input');
const servingInput = document.getElementById('serving');

// Mobile Menu Toggle
mobileMenuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Smooth Scrolling for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
            
            // Close mobile menu if open
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }
        }
    });
});

// Goal Button Selection
goalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        goalBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// Tab Functionality
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        
        // Update active tab button
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Show corresponding tab content
        tabContents.forEach(content => {
            if (content.id === `${tabId}-tab`) {
                content.style.display = 'block';
            } else {
                content.style.display = 'none';
            }
        });
    });
});

// Diet Tabs
dietTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const dietId = tab.getAttribute('data-diet');
        
        // Update active diet tab
        dietTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Show corresponding diet content
        dietContents.forEach(content => {
            if (content.id === `${dietId}-plan`) {
                content.style.display = 'block';
            } else {
                content.style.display = 'none';
            }
        });
    });
});

// Calorie Calculator
calculateBtn.addEventListener('click', calculateCalories);

function calculateCalories() {
    // Get user inputs
    const age = parseInt(document.getElementById('age').value);
    const gender = document.getElementById('gender').value;
    const weight = parseFloat(document.getElementById('weight').value);
    const height = parseFloat(document.getElementById('height').value);
    const activity = parseFloat(document.getElementById('activity').value);
    const goal = document.querySelector('.goal-btn.active').getAttribute('data-goal');
    
    // Validate inputs
    if (!age || !weight || !height) {
        alert('Please fill in all required fields');
        return;
    }
    
    // Calculate BMR (Basal Metabolic Rate)
    let bmr;
    if (gender === 'male') {
        bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
        bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }
    
    // Calculate TDEE (Total Daily Energy Expenditure)
    let tdee = bmr * activity;
    
    // Adjust based on goal
    let targetCalories;
    let proteinMultiplier, fatPercentage, carbPercentage;
    
    switch(goal) {
        case 'lose':
            targetCalories = tdee * 0.8; // 20% deficit
            proteinMultiplier = 2.2; // Higher protein for fat loss
            fatPercentage = 0.25; // 25% of calories from fat
            break;
        case 'gain':
            targetCalories = tdee * 1.1; // 10% surplus
            proteinMultiplier = 1.8;
            fatPercentage = 0.25;
            break;
        case 'maintain':
        default:
            targetCalories = tdee;
            proteinMultiplier = 1.6;
            fatPercentage = 0.25;
    }
    
    // Calculate macronutrients (in grams)
    const proteinGrams = Math.round(weight * proteinMultiplier);
    const proteinCalories = proteinGrams * 4;
    
    const fatCalories = targetCalories * fatPercentage;
    const fatGrams = Math.round(fatCalories / 9);
    
    const remainingCalories = targetCalories - proteinCalories - fatCalories;
    const carbGrams = Math.round(remainingCalories / 4);
    
    // Update UI with results
    updateResults(Math.round(targetCalories), proteinGrams, carbGrams, fatGrams, goal);
    
    // Show results section
    resultsPlaceholder.style.display = 'none';
    resultsContent.style.display = 'block';
    
    // Update progress bars with animation
    animateProgressBars(proteinGrams, carbGrams, fatGrams);
    
    // Generate quick tips based on user's goal
    generateQuickTips(goal, proteinGrams, carbGrams, fatGrams);
    
    // Update calorie and macro targets in the food log
    updateMacroTargets(Math.round(targetCalories), proteinGrams, carbGrams, fatGrams);
}

function updateResults(calories, protein, carbs, fats, goal) {
    // Update calorie display
    document.getElementById('calories').textContent = calories.toLocaleString();
    
    // Update macro amounts
    document.getElementById('protein').textContent = `${protein}g`;
    document.getElementById('carbs').textContent = `${carbs}g`;
    document.getElementById('fats').textContent = `${fats}g`;
    
    // Store values for progress bars
    document.querySelectorAll('.macro').forEach(macro => {
        const type = macro.querySelector('.macro-label').textContent.toLowerCase();
        let value, max;
        
        switch(type) {
            case 'protein':
                value = protein;
                max = Math.max(protein * 1.5, 200); // Cap at 200g or 1.5x target
                break;
            case 'carbs':
                value = carbs;
                max = Math.max(carbs * 1.5, 300); // Cap at 300g or 1.5x target
                break;
            case 'fats':
                value = fats;
                max = Math.max(fats * 1.5, 100); // Cap at 100g or 1.5x target
                break;
        }
        
        macro.setAttribute('data-value', value);
        macro.setAttribute('data-max', max);
    });
}

function animateProgressBars(protein, carbs, fats) {
    // Animate each progress bar
    document.querySelectorAll('.progress').forEach(progress => {
        const macro = progress.closest('.macro');
        const value = parseFloat(macro.getAttribute('data-value'));
        const max = parseFloat(macro.getAttribute('data-max'));
        const percentage = (value / max) * 100;
        
        // Reset width to 0 for animation
        progress.style.width = '0%';
        
        // Animate to calculated percentage
        setTimeout(() => {
            progress.style.width = `${Math.min(percentage, 100)}%`;
        }, 100);
    });
}

function generateQuickTips(goal, protein, carbs, fats) {
    const tipsList = document.getElementById('tips-list');
    tipsList.innerHTML = ''; // Clear existing tips
    
    const tips = [];
    
    // Add goal-specific tips
    if (goal === 'lose') {
        tips.push(
            'Focus on high-protein foods to maintain muscle mass while in a calorie deficit.',
            'Aim for 7-9 hours of sleep per night to support fat loss and recovery.',
            'Stay hydrated - drink at least 3-4 liters of water daily.'
        );
    } else if (goal === 'gain') {
        tips.push(
            'Eat every 2-3 hours to meet your calorie and protein goals.',
            'Prioritize compound exercises like squats, deadlifts, and bench press.',
            'Get adequate rest between workouts to allow for muscle recovery and growth.'
        );
    } else {
        tips.push(
            'Focus on whole, nutrient-dense foods for optimal health and performance.',
            'Maintain a consistent workout routine with progressive overload.',
            'Listen to your body and adjust your intake based on energy levels and performance.'
        );
    }
    
    // Add general nutrition tips
    tips.push(
        `Aim for at least ${protein}g of protein per day to support muscle growth and recovery.`,
        'Include a variety of colorful vegetables to ensure adequate micronutrient intake.',
        'Time your carbohydrates around workouts for optimal performance and recovery.'
    );
    
    // Create and append tip elements
    tips.forEach(tip => {
        const li = document.createElement('li');
        li.textContent = tip;
        tipsList.appendChild(li);
    });
}

// Food Log Functionality
let foodLog = [];
let dailyTotals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0
};

// Load saved data from localStorage
function loadSavedData() {
    const savedLog = localStorage.getItem('foodLog');
    const savedTotals = localStorage.getItem('dailyTotals');
    const savedTargets = localStorage.getItem('macroTargets');
    
    if (savedLog) {
        foodLog = JSON.parse(savedLog);
        renderFoodLog();
    }
    
    if (savedTotals) {
        Object.assign(dailyTotals, JSON.parse(savedTotals));
        updateMacroCircles();
    }
    
    if (savedTargets) {
        const targets = JSON.parse(savedTargets);
        updateMacroTargets(targets.calories, targets.protein, targets.carbs, targets.fats);
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('foodLog', JSON.stringify(foodLog));
    localStorage.setItem('dailyTotals', JSON.stringify(dailyTotals));
}

// Add food to log
addFoodBtn.addEventListener('click', () => {
    const name = foodNameInput.value.trim();
    const calories = parseFloat(caloriesInput.value) || 0;
    const protein = parseFloat(proteinInput.value) || 0;
    const carbs = parseFloat(carbsInput.value) || 0;
    const fats = parseFloat(fatsInput.value) || 0;
    const serving = parseFloat(servingInput.value) || 100;
    
    if (!name) {
        alert('Please enter a food name');
        return;
    }
    
    const foodItem = {
        id: Date.now(),
        name,
        calories,
        protein,
        carbs,
        fats,
        serving,
        timestamp: new Date().toISOString()
    };
    
    // Add to log
    foodLog.push(foodItem);
    
    // Update totals
    dailyTotals.calories += calories;
    dailyTotals.protein += protein;
    dailyTotals.carbs += carbs;
    dailyTotals.fats += fats;
    
    // Update UI
    renderFoodLog();
    updateMacroCircles();
    saveData();
    
    // Reset form
    foodNameInput.value = '';
    caloriesInput.value = '';
    proteinInput.value = '';
    carbsInput.value = '';
    fatsInput.value = '';
    servingInput.value = '100';
});

// Render food log entries
function renderFoodLog() {
    if (foodLog.length === 0) {
        foodEntries.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-utensils"></i>
                <p>No meals logged yet</p>
                <small>Add your first meal to see your nutrition summary</small>
            </div>
        `;
        return;
    }
    
    // Group by date
    const groupedByDate = foodLog.reduce((acc, item) => {
        const date = new Date(item.timestamp).toLocaleDateString();
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(item);
        return acc;
    }, {});
    
    // Create HTML for each date group
    let html = '';
    
    for (const [date, items] of Object.entries(groupedByDate)) {
        // Calculate subtotal for the date
        const subtotal = items.reduce((acc, item) => ({
            calories: acc.calories + item.calories,
            protein: acc.protein + item.protein,
            carbs: acc.carbs + item.carbs,
            fats: acc.fats + item.fats
        }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
        
        html += `
            <div class="food-log-date">
                <h5>${date}</h5>
                <div class="food-log-items">
                    ${items.map(item => `
                        <div class="food-log-item" data-id="${item.id}">
                            <div class="food-info">
                                <span class="food-name">${item.name}</span>
                                <span class="food-serving">${item.serving}g</span>
                            </div>
                            <div class="food-macros">
                                <span class="calories">${item.calories} cal</span>
                                <span class="protein">P: ${item.protein}g</span>
                                <span class="carbs">C: ${item.carbs}g</span>
                                <span class="fats">F: ${item.fats}g</span>
                                <button class="delete-food" data-id="${item.id}">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="food-log-subtotal">
                    <span>Total:</span>
                    <span>${subtotal.calories} cal</span>
                    <span>P: ${subtotal.protein.toFixed(1)}g</span>
                    <span>C: ${subtotal.carbs.toFixed(1)}g</span>
                    <span>F: ${subtotal.fats.toFixed(1)}g</span>
                </div>
            </div>
        `;
    }
    
    foodEntries.innerHTML = html;
    
    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-food').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const foodId = parseInt(btn.getAttribute('data-id'));
            deleteFoodItem(foodId);
        });
    });
}

// Delete food item from log
function deleteFoodItem(foodId) {
    const index = foodLog.findIndex(item => item.id === foodId);
    if (index === -1) return;
    
    // Update totals
    const item = foodLog[index];
    dailyTotals.calories -= item.calories;
    dailyTotals.protein -= item.protein;
    dailyTotals.carbs -= item.carbs;
    dailyTotals.fats -= item.fats;
    
    // Remove from log
    foodLog.splice(index, 1);
    
    // Update UI
    renderFoodLog();
    updateMacroCircles();
    saveData();
}

// Update macro circles in the UI
function updateMacroCircles() {
    // Update current values
    document.querySelectorAll('.circle-text .current').forEach(span => {
        const type = span.closest('.circle-text').querySelector('small').textContent;
        let value;
        
        switch(type) {
            case 'calories':
                value = Math.round(dailyTotals.calories);
                break;
            case 'protein':
                value = dailyTotals.protein.toFixed(1);
                break;
            case 'carbs':
                value = dailyTotals.carbs.toFixed(1);
                break;
            case 'fats':
                value = dailyTotals.fats.toFixed(1);
                break;
        }
        
        span.textContent = value;
    });
    
    // Update circle progress
    updateCircleProgress('calories', dailyTotals.calories);
    updateCircleProgress('protein', dailyTotals.protein);
    updateCircleProgress('carbs', dailyTotals.carbs);
    updateCircleProgress('fats', dailyTotals.fats);
}

function updateCircleProgress(type, value) {
    const circle = document.getElementById(`${type}-circle`);
    if (!circle) return;
    
    const target = parseFloat(circle.querySelector('.target').textContent) || 1;
    const percentage = Math.min((value / target) * 100, 100);
    
    // Update circle gradient based on percentage
    let color;
    if (type === 'calories') {
        color = percentage > 100 ? '#ff3b30' : '#4a6bff';
    } else if (type === 'protein') {
        color = percentage > 100 ? '#4cd964' : '#4cd964';
    } else if (type === 'carbs') {
        color = percentage > 100 ? '#ff9500' : '#ff9500';
    } else if (type === 'fats') {
        color = percentage > 100 ? '#ff3b30' : '#ff3b30';
    }
    
    circle.style.background = `conic-gradient(${color} 0%, ${color} ${percentage}%, #f0f0f0 ${percentage}%, #f0f0f0 100%)`;
}

// Update macro targets in the food log
function updateMacroTargets(calories, protein, carbs, fats) {
    // Update target values
    document.querySelectorAll('.circle-text .target').forEach(span => {
        const type = span.closest('.circle-text').querySelector('small').textContent;
        switch(type) {
            case 'calories':
                span.textContent = calories.toLocaleString();
                break;
            case 'protein':
                span.textContent = `${protein}g`;
                break;
            case 'carbs':
                span.textContent = `${carbs}g`;
                break;
            case 'fats':
                span.textContent = `${fats}g`;
                break;
        }
    });
    
    // Save to localStorage
    localStorage.setItem('macroTargets', JSON.stringify({
        calories,
        protein,
        carbs,
        fats
    }));
    
    // Update progress circles
    updateMacroCircles();
}

// Initialize the app
function init() {
    // Load any saved data
    loadSavedData();
    
    // Set up event listeners for workout cards
    document.querySelectorAll('.workout-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // Only navigate if the click wasn't on a button
            if (!e.target.closest('.btn')) {
                const workoutType = card.getAttribute('data-workout');
                // In a real app, this would navigate to a workout detail page
                alert(`Loading ${workoutType} workout...`);
            }
        });
    });
    
    // Set up event listener for food image upload
    const foodImageInput = document.getElementById('food-image');
    if (foodImageInput) {
        foodImageInput.addEventListener('change', handleFoodImageUpload);
    }
    
    // Add smooth scrolling to all links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#' || href.startsWith('#')) {
                e.preventDefault();
                const targetId = href;
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Add scroll event for navbar
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.padding = '10px 0';
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 15px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.padding = '15px 0';
            navbar.style.backgroundColor = 'white';
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        }
    });
}

// Handle food image upload (simulated - in a real app, this would use an API)
function handleFoodImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // In a real app, you would upload the image to an API for analysis
    // This is a simulation that shows a loading state and then populates the form
    
    // Show loading state
    const cameraPreview = document.querySelector('.camera-preview');
    const originalHTML = cameraPreview.innerHTML;
    cameraPreview.innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Analyzing your food...</p>
        </div>
    `;
    
    // Simulate API call
    setTimeout(() => {
        // This is mock data - in a real app, this would come from an AI API
        const mockFoodData = {
            name: 'Grilled Chicken Salad',
            calories: 350,
            protein: 35,
            carbs: 15,
            fats: 18,
            serving: 250
        };
        
        // Populate the form
        foodNameInput.value = mockFoodData.name;
        caloriesInput.value = mockFoodData.calories;
        proteinInput.value = mockFoodData.protein;
        carbsInput.value = mockFoodData.carbs;
        fatsInput.value = mockFoodData.fats;
        servingInput.value = mockFoodData.serving;
        
        // Switch to manual tab and show success
        document.querySelector('[data-tab="manual"]').click();
        
        // Show success message
        const successMsg = document.createElement('div');
        successMsg.className = 'success-message';
        successMsg.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>Food analyzed successfully! Review and add to log.</span>
        `;
        
        const form = document.querySelector('.manual-entry');
        form.insertBefore(successMsg, form.firstChild);
        
        // Remove success message after 5 seconds
        setTimeout(() => {
            successMsg.remove();
        }, 5000);
        
        // Restore camera preview
        cameraPreview.innerHTML = originalHTML;
        foodImageInput.value = ''; // Reset file input
        
        // Add event listener again (since we replaced the HTML)
        document.getElementById('food-image').addEventListener('change', handleFoodImageUpload);
    }, 2000);
}

// Workout Data
const workoutData = {
    chest: {
        name: 'Chest Workout',
        athlete: 'Dwayne "The Rock" Johnson',
        image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        exercises: [
            { name: 'Barbell Bench Press', sets: 4, reps: '8-12', rest: '60-90s' },
            { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12', rest: '60s' },
            { name: 'Chest Dips', sets: 3, reps: 'To Failure', rest: '45s' },
            { name: 'Cable Flys', sets: 3, reps: '12-15', rest: '45s' },
            { name: 'Push-ups', sets: 3, reps: 'To Failure', rest: '30s' }
        ],
        cutting: {
            tips: [
                'Keep rest periods under 60 seconds between sets',
                'Focus on controlled movements with perfect form',
                'Add drop sets on your last set of each exercise',
                'Aim for higher reps (12-15) with moderate weight',
                'Finish with 5 minutes of high-intensity cardio'
            ]
        },
        bulking: {
            tips: [
                'Rest 2-3 minutes between heavy sets',
                'Focus on progressive overload each week',
                'Use a spotter for heavy bench presses',
                'Keep reps in the 6-10 range for main lifts',
                'Eat a protein-rich meal within 30 minutes post-workout'
            ]
        }
    },
    back: {
        name: 'Back Workout',
        athlete: 'Arnold Schwarzenegger',
        image: 'https://images.unsplash.com/photo-1581009137042-c552e485697a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        exercises: [
            { name: 'Pull-ups', sets: 4, reps: '8-12', rest: '60s' },
            { name: 'Bent Over Rows', sets: 4, reps: '8-10', rest: '90s' },
            { name: 'Lat Pulldown', sets: 3, reps: '10-12', rest: '60s' },
            { name: 'Seated Cable Rows', sets: 3, reps: '12-15', rest: '45s' },
            { name: 'Face Pulls', sets: 3, reps: '15-20', rest: '30s' }
        ],
        cutting: {
            tips: [
                'Focus on mind-muscle connection',
                'Keep rest periods under 60 seconds',
                'Use straps if grip is limiting your back workout',
                'Squeeze at the top of each rep',
                'Finish with 5 minutes of rowing machine'
            ]
        },
        bulking: {
            tips: [
                'Use straps for heavy deadlifts and rows',
                'Focus on progressive overload',
                'Keep reps in the 6-10 range for main lifts',
                'Maintain strict form to avoid injury',
                'Eat in a calorie surplus to support growth'
            ]
        }
    },
    legs: {
        name: 'Leg Workout',
        athlete: 'Tom Platz',
        image: 'https://images.unsplash.com/photo-1571019614242-c6c33508fde1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        exercises: [
            { name: 'Barbell Squats', sets: 5, reps: '6-8', rest: '120s' },
            { name: 'Romanian Deadlifts', sets: 4, reps: '8-10', rest: '90s' },
            { name: 'Leg Press', sets: 4, reps: '10-12', rest: '60s' },
            { name: 'Walking Lunges', sets: 3, reps: '12-15 each leg', rest: '45s' },
            { name: 'Calf Raises', sets: 4, reps: '15-20', rest: '30s' }
        ],
        cutting: {
            tips: [
                'Use higher reps (12-15) with moderate weight',
                'Keep rest periods under 60 seconds',
                'Focus on time under tension',
                'Add drop sets on your last set of each exercise',
                'Finish with 10 minutes of incline walking'
            ]
        },
        bulking: {
            tips: [
                'Focus on progressive overload each week',
                'Rest 2-3 minutes between heavy sets',
                'Use a full range of motion',
                'Keep reps in the 6-10 range for main lifts',
                'Eat in a calorie surplus to support growth'
            ]
        }
    },
    arms: {
        name: 'Arms Workout',
        athlete: 'Phil Heath',
        image: 'https://images.unsplash.com/photo-1583454110551-21dc5e52c3b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        exercises: [
            { name: 'Barbell Curls', sets: 4, reps: '8-12', rest: '60s' },
            { name: 'Skull Crushers', sets: 4, reps: '8-10', rest: '60s' },
            { name: 'Hammer Curls', sets: 3, reps: '10-12', rest: '45s' },
            { name: 'Tricep Rope Pushdown', sets: 3, reps: '12-15', rest: '45s' },
            { name: 'Preacher Curls', sets: 3, reps: '12-15', rest: '30s' }
        ],
        cutting: {
            tips: [
                'Focus on the mind-muscle connection',
                'Keep rest periods under 45 seconds',
                'Squeeze at the top of each rep',
                'Use a full range of motion',
                'Finish with a drop set on your last exercise'
            ]
        },
        bulking: {
            tips: [
                'Focus on progressive overload',
                'Rest 60-90 seconds between sets',
                'Keep reps in the 8-12 range',
                'Use a spotter for heavy sets',
                'Eat in a calorie surplus to support growth'
            ]
        }
    },
    shoulders: {
        name: 'Shoulders Workout',
        athlete: 'Kai Greene',
        image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        exercises: [
            { name: 'Military Press', sets: 4, reps: '6-8', rest: '90s' },
            { name: 'Dumbbell Lateral Raises', sets: 4, reps: '12-15', rest: '60s' },
            { name: 'Face Pulls', sets: 3, reps: '15-20', rest: '45s' },
            { name: 'Front Plate Raises', sets: 3, reps: '12-15', rest: '45s' },
            { name: 'Rear Delt Flyes', sets: 3, reps: '15-20', rest: '30s' }
        ],
        cutting: {
            tips: [
                'Focus on controlled movements',
                'Keep rest periods under 45 seconds',
                'Use lighter weights with perfect form',
                'Squeeze at the top of each rep',
                'Finish with a drop set on your last exercise'
            ]
        },
        bulking: {
            tips: [
                'Focus on progressive overload',
                'Rest 60-90 seconds between sets',
                'Keep reps in the 8-12 range',
                'Use a spotter for heavy overhead presses',
                'Eat in a calorie surplus to support growth'
            ]
        }
    },
    fullbody: {
        name: 'Full Body Workout',
        athlete: 'Rich Froning',
        image: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        exercises: [
            { name: 'Deadlifts', sets: 4, reps: '5-8', rest: '120s' },
            { name: 'Pull-ups', sets: 4, reps: '8-12', rest: '90s' },
            { name: 'Dumbbell Shoulder Press', sets: 3, reps: '8-10', rest: '60s' },
            { name: 'Dips', sets: 3, reps: '10-12', rest: '60s' },
            { name: 'Barbell Squats', sets: 4, reps: '8-10', rest: '90s' },
            { name: 'Plank', sets: 3, reps: '60s', rest: '30s' }
        ],
        cutting: {
            tips: [
                'Keep rest periods under 60 seconds',
                'Focus on compound movements',
                'Use supersets to save time',
                'Keep intensity high',
                'Finish with 10 minutes of HIIT'
            ]
        },
        bulking: {
            tips: [
                'Focus on progressive overload',
                'Rest 2-3 minutes between heavy sets',
                'Keep reps in the 6-10 range for main lifts',
                'Use a spotter for heavy lifts',
                'Eat in a calorie surplus to support growth'
            ]
        }
    }
};

// Initialize the app when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    init();
    initWorkoutPlanner();
});

// Initialize Workout Planner
function initWorkoutPlanner() {
    const bodyPartBtns = document.querySelectorAll('.body-part-btn');
    const startWorkoutBtn = document.getElementById('start-workout-btn');
    const logWorkoutBtn = document.getElementById('log-workout-btn');
    
    // Set default workout
    loadWorkout('chest');
    
    // Add event listeners to body part buttons
    bodyPartBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            bodyPartBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            // Load workout for selected body part
            loadWorkout(this.getAttribute('data-bodypart'));
        });
    });
    
    // Start workout button
    startWorkoutBtn.addEventListener('click', function() {
        alert('Starting your workout! Track your sets and reps.');
        // In a real app, this would start a workout timer and tracking
    });
    
    // Log workout button
    logWorkoutBtn.addEventListener('click', function() {
        alert('Workout logged! Great job!');
        // In a real app, this would save the workout to a log
    });
    
    // Update workout goal display when calorie calculator is used
    document.getElementById('calculate-btn')?.addEventListener('click', function() {
        updateWorkoutGoalDisplay();
    });
}

// Load workout for selected body part
function loadWorkout(bodyPart) {
    const workout = workoutData[bodyPart];
    if (!workout) return;
    
    // Update athlete image and name
    document.getElementById('athlete-img').src = workout.image;
    document.getElementById('athlete-name').textContent = workout.athlete;
    
    // Update workout tips based on goal
    updateWorkoutTips(workout);
    
    // Render exercises
    renderExercises(workout.exercises);
    
    // Enable buttons
    document.getElementById('start-workout-btn').disabled = false;
    document.getElementById('log-workout-btn').disabled = false;
}

// Update workout tips based on user's goal
function updateWorkoutTips(workout) {
    const tipsList = document.getElementById('workout-tips-list');
    const goal = getCurrentGoal(); // 'cutting', 'bulking', or 'maintain'
    
    // Get tips based on goal, default to bulking if no goal set
    const tips = workout[goal]?.tips || workout.bulking?.tips || [
        'Warm up for 5-10 minutes before starting',
        'Maintain proper form for each exercise',
        'Rest 60-90 seconds between sets',
        'Stay hydrated throughout your workout'
    ];
    
    // Clear existing tips
    tipsList.innerHTML = '';
    
    // Add new tips
    tips.forEach(tip => {
        const li = document.createElement('li');
        li.textContent = tip;
        tipsList.appendChild(li);
    });
}

// Render exercises for the selected workout
function renderExercises(exercises) {
    const exerciseList = document.getElementById('exercise-list');
    
    // Clear existing exercises
    exerciseList.innerHTML = '';
    
    // Add each exercise
    exercises.forEach((exercise, index) => {
        const exerciseEl = document.createElement('div');
        exerciseEl.className = 'exercise-item';
        exerciseEl.innerHTML = `
            <div class="exercise-header">
                <div class="exercise-name">${exercise.name}</div>
                <div class="exercise-sets-reps">${exercise.sets} sets × ${exercise.reps}</div>
            </div>
            <div class="exercise-sets">
                ${Array(exercise.sets).fill().map((_, i) => `
                    <div class="set">
                        <div class="set-number">Set ${i + 1}</div>
                        <div class="set-value">${exercise.reps}</div>
                    </div>
                `).join('')}
            </div>
            <div class="exercise-rest">Rest: ${exercise.rest}</div>
        `;
        exerciseList.appendChild(exerciseEl);
    });
}

// Get user's current goal from the calculator
function getCurrentGoal() {
    const activeGoalBtn = document.querySelector('.goal-btn.active');
    return activeGoalBtn ? activeGoalBtn.getAttribute('data-goal') : 'maintain';
}

// Update workout goal display based on calculator selection
function updateWorkoutGoalDisplay() {
    const goal = getCurrentGoal();
    const goalDisplay = document.getElementById('workout-goal-display');
    let goalText = '';
    let icon = 'info-circle';
    
    switch(goal) {
        case 'lose':
            goalText = 'Cutting: Higher reps (12-15), shorter rest (30-60s)';
            icon = 'fire';
            break;
        case 'gain':
            goalText = 'Bulking: Lower reps (6-10), longer rest (2-3 min)';
            icon = 'dumbbell';
            break;
        case 'maintain':
        default:
            goalText = 'Maintenance: Moderate reps (8-12), 60-90s rest';
            icon = 'balance-scale';
    }
    
    goalDisplay.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${goalText}</span>
    `;
    
    // Reload current workout to update tips based on new goal
    const activeBodyPart = document.querySelector('.body-part-btn.active');
    if (activeBodyPart) {
        loadWorkout(activeBodyPart.getAttribute('data-bodypart'));
    }
}
