// Smart Local Rule-Based AI Engine

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const chatWithCoach = async (history, message, context = null) => {
  await delay(800);
  const msg = message.toLowerCase();
  
  const total = context?.totalEmissions || 0;
  const transportVal = context?.transport?.emissions || 0;
  const energyVal = context?.electricity?.emissions || 0;
  const foodVal = context?.food?.emissions || 0;
  const waterVal = context?.water?.emissions || 0;
  const wasteVal = context?.waste?.emissions || 0;
  
  // Custom responses based on topics
  if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
    return `Hello! I'm your CarbonMind AI Sustainability Coach. 🌱 
    
I can analyze your footprint data, suggest actionable ways to save carbon (and money!), or design custom green challenges for you. 

${total > 0 ? `I see your current monthly footprint is **${total} kg CO2e**. Where would you like to start making improvements today?` : "I notice you haven't filled out our Carbon Footprint Calculator yet. Try doing that first so I can give you personalized advice!"}`;
  }
  
  if (msg.includes('transport') || msg.includes('car') || msg.includes('fly') || msg.includes('travel')) {
    return `Transportation is often the largest single source of individual emissions. ${transportVal > 0 ? `Currently, your transport footprint is **${transportVal} kg CO2e/month**.` : ''}
    
Here are my top recommendations to lower your travel emissions:
1. **Active Transit**: Walk or cycle for trips under 2 miles. It's zero-emission and great for your health!
2. **Public Transportation**: Utilizing buses or trains cuts transit emissions by up to 70% per mile.
3. **Smart Commuting**: Consider carpooling twice a week, or asking if remote work is possible.
4. **Eco-Driving**: Smooth acceleration, keeping tires inflated, and reducing highway speed by 5-10 mph improves fuel efficiency by 15%.`;
  }
  
  if (msg.includes('energy') || msg.includes('electricity') || msg.includes('power') || msg.includes('light')) {
    return `Home energy accounts for a significant portion of utility bills and power grid emissions. ${energyVal > 0 ? `Your energy footprint stands at **${energyVal} kg CO2e/month**.` : ''}
    
Here's how to easily audit and lower your consumption:
- **Unplug Standby Devices**: Smart strips or unplugging unused chargers/TVs saves up to 10% on your power bill (eliminates "vampire draw").
- **LED Lighting**: Swapping out traditional bulbs for LEDs reduces light electricity consumption by 85%.
- **Thermostat Adjustments**: Setting your heater 2°F cooler in winter, or air conditioner 2°F warmer in summer, saves around 300 kg CO2e annually.
- **Cold Water Laundry**: Washing clothes in cold water saves 90% of the energy normally used to heat water.`;
  }
  
  if (msg.includes('food') || msg.includes('meat') || msg.includes('diet') || msg.includes('eat')) {
    return `Diet choices play a major role in global emissions. ${foodVal > 0 ? `Your food emissions are estimated at **${foodVal} kg CO2e/month**.` : ''}
    
Here are practical ways to adopt a lower-carbon diet:
- **Go Plant-Forward**: Replacing beef or lamb with chicken, fish, or legumes just 3 days a week can cut your dietary emissions by 30%.
- **Minimize Food Waste**: Buy only what you need, freeze excess food, and store produce correctly. Food waste in landfills produces highly potent methane gas.
- **Eat Seasonally and Locally**: Out-of-season produce often requires intensive heated greenhouse farming or air freight transport.`;
  }
  
  if (msg.includes('waste') || msg.includes('recycle') || msg.includes('compost') || msg.includes('plastic')) {
    return `Managing waste properly keeps materials out of landfills and reduces raw material manufacturing demands. ${wasteVal > 0 ? `Your waste footprint is **${wasteVal} kg CO2e/month**.` : ''}
    
Try incorporating these strategies:
- **Refuse Single-Use Plastics**: Carry a reusable water bottle, coffee cup, and shopping bags.
- **Compost Organics**: Yard waste and food scraps make up 30% of municipal trash. Composting them returns nutrients to the soil instead of creating landfill methane.
- **Recycle Correctly**: Wash out containers before recycling. Contaminated cardboard or plastic usually ends up incinerated or landfilled.`;
  }
  
  if (msg.includes('plan') || msg.includes('reduce') || msg.includes('help') || msg.includes('savings')) {
    return `Based on your profiles, I recommend setting up a **Carbon Reduction Action Plan**.
    
Here is a high-level weekly schedule you can follow starting today:
* **Week 1**: Commit to walking/biking for all trips under 2 miles. (Est. savings: ~15 kg CO2e)
* **Week 2**: Unplug all standby power strips before bed. (Est. savings: ~8 kg CO2e)
* **Week 3**: Implement one completely meatless day this week. (Est. savings: ~12 kg CO2e)
* **Week 4**: Take 5-minute showers instead of 10-minute ones. (Est. savings: ~10 kg CO2e)
    
Would you like me to generate a fully customized 4-week action plan for your current profile? Just ask "Generate my plan"!`;
  }

  // Default general eco response
  return `That's a great question. Taking care of our planet starts with understanding the systems we interact with.
  
Every small action counts. For example, did you know that saving just 10 kWh of electricity reduces about 4 kg of CO2 emissions from coal-fired power plants? Or that skipping one beef burger saves enough water to shower for 3 weeks?

Tell me more about your daily habits (like how you commute, what you eat, or how you heat your home) and I can help you find the easiest way to make a difference!`;
};

export const generateWeeklyReport = async (records, challenges) => {
  await delay(1200);
  const latestRecord = records[0] || { transport: 240, electricity: 180, water: 45, food: 190, waste: 60, total: 715 };
  const total = latestRecord.total;
  
  // Calculate category percentages
  const pctTransport = Math.round((latestRecord.transport / total) * 100) || 0;
  const pctEnergy = Math.round((latestRecord.electricity / total) * 100) || 0;
  const pctFood = Math.round((latestRecord.food / total) * 100) || 0;
  const pctWater = Math.round((latestRecord.water / total) * 100) || 0;
  const pctWaste = Math.round((latestRecord.waste / total) * 100) || 0;

  const completedCount = challenges.filter(c => c.completed).length;

  return `# Weekly Carbon Audit Report
*Generated on: ${new Date().toLocaleDateString()} (Local Offline Engine)*

## 1. Executive Summary
Your current estimated carbon footprint is **${total} kg CO2e/month**. This is **${total < 1000 ? 'better than' : 'higher than'}** the typical European average (~600 kg CO2e/month) and **${total < 1300 ? 'below' : 'above'}** the average North American footprint (~1300 kg CO2e/month). 

## 2. Monthly Emissions Analysis
Here is a breakdown of how your carbon footprint is distributed:

*   **Transportation**: **${latestRecord.transport} kg CO2e** (${pctTransport}% of total)
*   **Electricity**: **${latestRecord.electricity} kg CO2e** (${pctEnergy}% of total)
*   **Food & Diet**: **${latestRecord.food} kg CO2e** (${pctFood}% of total)
*   **Water Usage**: **${latestRecord.water} kg CO2e** (${pctWater}% of total)
*   **Waste Generation**: **${latestRecord.waste} kg CO2e** (${pctWaste}% of total)

### Key Insight
Your highest carbon emission category is **${pctTransport >= pctEnergy && pctTransport >= pctFood ? 'Transportation' : (pctEnergy >= pctFood ? 'Electricity' : 'Food & Diet')}**. Focusing reduction efforts here will yield the largest ecological dividends.

## 3. Challenge Progress & Achievements
*   **Active/Completed Challenges this week**: ${challenges.length}
*   **Successfully Completed**: ${completedCount}
*   **Eco-Points Earned**: ${completedCount * 150} Points
*   **Eco Badge Status**: Verified

## 4. Weekly Impact Opportunities
Here are three highly effective adjustments you can make to lower your footprint starting today:

### 1. Shift Commutes to Public Transit (Transport Focus)
*   **Action**: Take public transport or carpool for your regular commute twice this week.
*   **Estimated Monthly Savings**: **35 kg CO2e**
*   **Difficulty**: Medium

### 2. Standardize Shower Times to 5 Minutes (Water/Energy Focus)
*   **Action**: Shorten shower durations. Hot water heating is a major energy drain.
*   **Estimated Monthly Savings**: **12 kg CO2e**
*   **Difficulty**: Low

### 3. Replace Beef/Lamb with Plant Proteins (Diet Focus)
*   **Action**: Try a meatless Monday, swapping high-impact beef for beans, tofu, or lentils.
*   **Estimated Monthly Savings**: **25 kg CO2e**
*   **Difficulty**: Low
`;
};

export const generateCarbonReductionPlan = async (latestRecord) => {
  await delay(1000);
  const rec = latestRecord || { transport: 240, electricity: 180, water: 45, food: 190, waste: 60, total: 715 };
  
  return `# Personalized Carbon Reduction Plan (4-Week Challenge)
*Target Monthly Footprint: Reduce from ${rec.total} kg CO2e to ${Math.round(rec.total * 0.85)} kg CO2e (15% Savings)*

## Week 1: Smart Transit Habits
*   **Milestone**: Cut commuting emissions.
*   **Steps**:
    *   Walk or cycle for all errands under 1.5 miles.
    *   Plan car trips efficiently to combine errands.
    *   Maintain correct tire pressure (improves MPG by 3%).
*   **Estimated Savings**: **35 kg CO2e / month**

## Week 2: Plug and Power Audit
*   **Milestone**: Eliminate phantom energy loads at home.
*   **Steps**:
    *   Unplug electronics like TVs, stereos, and game consoles when not in use.
    *   Turn off lights immediately when leaving an empty room.
    *   Enable eco mode on computing devices and smart TVs.
*   **Estimated Savings**: **18 kg CO2e / month**

## Week 3: Low-Impact Eating
*   **Milestone**: Introduce sustainable foods and reduce packaging.
*   **Steps**:
    *   Adopt a plant-focused diet for 3 out of 7 days.
    *   Buy grains and spices in bulk to reduce plastic wrappers.
    *   Eat fresh leftovers instead of letting food spoil in the fridge.
*   **Estimated Savings**: **22 kg CO2e / month**

## Week 4: Water and Waste Systems
*   **Milestone**: Lower heated water usage and audit recycling bins.
*   **Steps**:
    *   Wash clothes on the "Cold/Eco" setting.
    *   Collect cold shower-warming water to water house plants.
    *   Recycle paper, glass, and metals properly.
*   **Estimated Savings**: **15 kg CO2e / month**

---
*Follow these weekly goals to achieve a total estimated savings of **90 kg CO2e**!*`;
};

export const generatePersonalizedChallenges = async (sustainabilityScore, categoryBreakdown) => {
  await delay(900);
  
  // Custom mock challenges list
  const challengePool = [
    { title: 'Zero Waste Week', type: 'waste', goal: 'Compost all food scraps and refuse single-use packaging.', points: 180, target: 7 },
    { title: 'Bike to Work/School', type: 'transport', goal: 'Leave the car behind and cycle for your daily commute.', points: 220, target: 5 },
    { title: 'Eco Laundry', type: 'energy', goal: 'Wash clothes exclusively on cold cycle and air dry them.', points: 120, target: 4 },
    { title: 'Vegan Days', type: 'food', goal: 'Consume zero animal-based products for two days.', points: 160, target: 2 },
    { title: '5-Minute Showers', type: 'water', goal: 'Keep showers to 5 minutes or less to save heated water.', points: 100, target: 5 }
  ];

  // Return challenges (mix of highest priority first)
  const topSectors = categoryBreakdown || ['transport', 'energy', 'food'];
  const selected = [];
  
  // Find challenges matching highest sectors
  for (const sector of topSectors) {
    const found = challengePool.find(ch => ch.type === sector || (sector === 'electricity' && ch.type === 'energy'));
    if (found && !selected.includes(found)) {
      selected.push(found);
    }
  }

  // Fill up to 4 challenges
  for (const ch of challengePool) {
    if (selected.length < 4 && !selected.includes(ch)) {
      selected.push(ch);
    }
  }

  return selected;
};
