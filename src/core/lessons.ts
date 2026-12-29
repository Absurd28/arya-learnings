import type { Question } from './types.ts';
/** One lesson for each topic: what it covers, the main ideas, a worked example and a tip. `checks` are extra questions for topics that few papers cover. */
export interface Lesson { covers: string[]; points: { head: string; text: string }[]; ask: string; steps: string[]; tip: string; checks: Question[] }
export const LESSONS: Record<string, Lesson> = {};
function L(id: string, covers: string, points: string, ask: string, steps: string, tip: string, checks = '') {
  LESSONS[id] = { covers: covers.split('; '), points: points.trim().split('\n').map(p => { const i = p.indexOf(': '); return { head: p.slice(0, i).trim(), text: p.slice(i + 2) }; }), ask, steps: steps.split(' | '), tip,
    checks: checks.trim() ? checks.trim().split('\n').map((c, i): Question => { const [text, right, a, b, d, why] = c.split(' | ').map(x => x.trim()), options = [a, b, d], answer = (i * 3 + id.length) % 4; options.splice(answer, 0, right); return { id: `check-${id}-${i}`, paperId: 'lesson', num: i + 1, text, options, answer, explanation: why, topic: id, source: 'fresh' }; }) : [] };
}

// Maths
L('percentage', 'Percent and fractions; Increase and decrease; Successive change; Population and elections', `
Meaning: Percent means "out of 100". x% of y = x × y ÷ 100, and x% of y equals y% of x.
Useful fractions: 1/2 = 50%, 1/3 = 33⅓%, 1/4 = 25%, 1/5 = 20%, 1/6 = 16⅔%, 1/8 = 12½%, 1/9 = 11 1/9%.
Percent change: Change ÷ original value × 100. Always divide by the value before the change.
Two changes in a row: a% then b% gives a + b + ab/100. Use a minus sign for a decrease.
Undoing a change: If a value rises by r%, it must fall by 100r ÷ (100 + r)% to return.`, 'A salary rises by 20% and is then cut by 10%. What is the net change?', 'Use a + b + ab/100 with a = 20 and b = −10. | 20 − 10 + (20 × −10)/100 = 10 − 2 = 8. | The salary is 8% higher.', 'When no starting value is given, take 100.');
L('profit-loss', 'Cost and selling price; Marked price and discount; Successive discounts; False weights', `
Profit and loss: Profit = SP − CP. Loss = CP − SP. Both percentages are taken on the cost price.
Selling price: SP = CP × (100 + profit%) ÷ 100, or CP × (100 − loss%) ÷ 100.
Discount: Discount is taken on the marked price. SP = MP × (100 − discount%) ÷ 100.
Linking MP and CP: MP ÷ CP = (100 + profit%) ÷ (100 − discount%).
Two discounts: a% and b% together equal a + b − ab/100 percent.
Same selling price: If two items sell at the same price, one at x% profit and one at x% loss, there is always a loss of x²/100 percent.`, 'A shopkeeper marks goods 40% above cost and gives a 25% discount. Find the profit percent.', 'Let the cost be 100, so the marked price is 140. | Selling price = 140 × 75/100 = 105. | Profit = 5 on 100, which is 5%.', 'Check what each percent is taken on: cost for profit, marked price for discount.');
L('interest', 'Simple interest; Compound interest; Half-yearly compounding; Difference between SI and CI', `
Simple interest: SI = P × R × T ÷ 100. It is the same every year.
Compound interest: Amount = P × (1 + R/100)^T. CI = Amount − P.
Half-yearly: Use half the rate and twice the number of periods.
Difference for 2 years: CI − SI = P × (R/100)².
Difference for 3 years: CI − SI = P × (R/100)² × (3 + R/100).
Doubling: With simple interest, money doubles when R × T = 100.`, 'Find the difference between CI and SI on ₹5,000 for 2 years at 10% a year.', 'For 2 years the difference is P × (R/100)². | 5000 × (0.1)² = 5000 × 0.01 = 50. | The difference is ₹50.', 'For the first year CI and SI are equal, so the gap comes only from interest on interest.');
L('ratio', 'Ratio and proportion; Partnership; Mixture and alligation; Ages', `
Sharing: To divide N in the ratio a : b, the parts are N × a/(a + b) and N × b/(a + b).
Joining ratios: For a : b and b : c, make b the same in both.
Proportion: If a : b = c : d, then a × d = b × c.
Partnership: Profit is shared in the ratio of money × time.
Alligation: Cheaper : dearer = (dearer price − mean) : (mean − cheaper price).
Ages: The difference between two ages never changes. The ratio does.`, 'In what ratio must rice at ₹40 a kg be mixed with rice at ₹60 a kg to get a mix worth ₹45 a kg?', 'Cheaper : dearer = (60 − 45) : (45 − 40). | That is 15 : 5. | The ratio is 3 : 1.', 'Write the parts as 3x and 5x, then use the given fact to find x.');
L('average', 'Simple average; Adding or removing a value; Weighted average; Consecutive numbers', `
Average: Average = sum ÷ number of values, so sum = average × number.
New member: New value = new average × new count − old average × old count.
Replacement: New person = old person + (change in average × count).
Consecutive numbers: The average is the middle value, or half of first + last.
First n numbers: Natural numbers average (n + 1)/2, even numbers n + 1, odd numbers n.
Average speed: For equal distances at x and y, it is 2xy ÷ (x + y).`, 'The average age of 24 students is 14. With the teacher included it becomes 15. How old is the teacher?', 'Sum for students = 24 × 14 = 336. | Sum with the teacher = 25 × 15 = 375. | The teacher is 375 − 336 = 39 years old.', 'Turn every average into a sum first.');
L('time-work', 'Work rates; Efficiency; Pipes and tanks; Men, days and hours', `
One day's work: If A finishes in a days, A does 1/a of the work each day.
Two together: A and B together take ab ÷ (a + b) days.
LCM method: Take the total work as the LCM of the days. Each person's rate becomes a whole number.
Pipes: A filling pipe adds and a leak subtracts.
Men and days: M₁ × D₁ × H₁ ÷ W₁ = M₂ × D₂ × H₂ ÷ W₂.
Efficiency: If A is twice as fast as B, A takes half the time.`, 'A can do a job in 12 days and B in 18 days. How long do they take together?', 'Take the work as LCM(12, 18) = 36 units. | A does 3 units and B does 2 units a day, so 5 together. | 36 ÷ 5 = 7.2 days.', 'Wages are shared in the ratio of work done, not days worked.');
L('speed', 'Speed, distance and time; Trains; Boats and streams; Relative speed; Races', `
Basic rule: Distance = speed × time.
Units: km/h to m/s: multiply by 5/18. m/s to km/h: multiply by 18/5.
Relative speed: Opposite directions: add the speeds. Same direction: subtract them.
Trains: To cross a pole a train covers its own length. To cross a platform it covers train + platform.
Boats: Downstream = boat + stream. Upstream = boat − stream. Boat = half the sum, stream = half the difference.`, 'A 150 m train crosses a 250 m platform in 20 seconds. Find its speed in km/h.', 'Distance = 150 + 250 = 400 m. | Speed = 400 ÷ 20 = 20 m/s. | 20 × 18/5 = 72 km/h.', 'Convert all units before you put numbers in the formula.');
L('number-system', 'Divisibility; HCF and LCM; Remainders; Unit digits; Types of numbers', `
HCF and LCM: For two numbers, HCF × LCM = product of the numbers.
Divisible by 3 or 9: The digit sum is divisible by 3 or 9.
Divisible by 4 or 8: The last two digits divide by 4. The last three divide by 8.
Divisible by 11: The difference between the sums of alternate digits is 0 or a multiple of 11.
Unit digits: Powers of 2, 3, 7 and 8 repeat every 4 steps. Powers of 4 and 9 repeat every 2.
Bells and lights: Things that happen together again: use LCM. Largest equal size: use HCF.`, 'What is the unit digit of 7⁴³?', 'Powers of 7 end in 7, 9, 3, 1 and then repeat. | 43 ÷ 4 leaves remainder 3. | The third digit in the cycle is 3.', '1 is neither prime nor composite, and 2 is the only even prime.');
L('simplification', 'Order of operations; Fractions and decimals; Surds and indices; Squares and cubes; Approximation', `
Order: Work out brackets first, then "of" and powers, then × and ÷ from left to right, then + and −.
Powers: aᵐ × aⁿ = aᵐ⁺ⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ, a⁰ = 1.
Roots: √(ab) = √a × √b. To clear 1/(√a + √b), multiply top and bottom by √a − √b.
Learn by heart: Squares up to 30, cubes up to 15 and tables up to 20.
Difference of squares: a² − b² = (a + b)(a − b) makes many sums quick.`, 'Find 103² − 97².', 'Use a² − b² = (a + b)(a − b). | (103 + 97) × (103 − 97) = 200 × 6. | The answer is 1,200.', 'In an approximation question, round first and then match the closest option.');
L('algebra', 'Identities; Linear equations; Quadratic equations; Polynomials', `
Squares: (a + b)² = a² + 2ab + b² and (a − b)² = a² − 2ab + b².
Cubes: a³ + b³ = (a + b)(a² − ab + b²) and a³ − b³ = (a − b)(a² + ab + b²).
x + 1/x: If x + 1/x = k, then x² + 1/x² = k² − 2 and x³ + 1/x³ = k³ − 3k.
Quadratics: For ax² + bx + c = 0, sum of roots = −b/a and product = c/a.
Roots: b² − 4ac above 0 gives two real roots, 0 gives equal roots, below 0 gives no real roots.
Special case: If a + b + c = 0, then a³ + b³ + c³ = 3abc.`, 'If x + 1/x = 5, find x² + 1/x².', 'Square both sides: x² + 2 + 1/x² = 25. | Subtract 2 from both sides. | The answer is 23.', 'Try easy values such as 0, 1 or −1 when the options are numbers.');
L('geometry', 'Lines and angles; Triangles; Circles; Area and perimeter; Volume and surface area', `
Triangles: Angles add to 180°. Area = ½ × base × height. An equilateral triangle has area (√3/4)a².
Right triangles: a² + b² = c². Know 3-4-5, 5-12-13, 8-15-17 and 7-24-25.
Circles: Circumference 2πr, area πr². The angle in a semicircle is 90°.
Polygons: Interior angles add to (n − 2) × 180°.
Solids: Cuboid volume lbh. Cylinder πr²h. Cone ⅓πr²h. Sphere (4/3)πr³.
Surfaces: Cube 6a². Curved cylinder 2πrh. Curved cone πrl. Sphere 4πr².`, 'The sides of a rectangle grow by 10% and 20%. By what percent does the area grow?', 'Area is a product, so use a + b + ab/100. | 10 + 20 + 200/100 = 32. | The area grows by 32%.', 'If lengths become k times, areas become k² times and volumes k³ times.');
L('trigonometry', 'Ratios; Standard angles; Identities; Heights and distances', `
Ratios: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent.
Standard values: sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2. cos runs the other way. tan 30° = 1/√3, tan 45° = 1, tan 60° = √3.
Identities: sin² + cos² = 1, 1 + tan² = sec², 1 + cot² = cosec².
Complements: sin(90° − θ) = cos θ and tan(90° − θ) = cot θ.
Heights: Draw the right triangle first. Height = distance × tan(angle of elevation).`, 'From a point 30 m from a tower, its top is seen at 60°. How tall is the tower?', 'tan 60° = height ÷ 30. | Height = 30 × √3. | It is about 52 m.', 'If the angle is 45°, the height equals the distance.', `
What is the value of sin² 25° + cos² 25°? | 1 | 0 | 2 | 1/2 | sin² θ + cos² θ = 1 for every angle.
A tower stands 20 m from a point on the ground, and its top is seen at 45°. How tall is it? | 20 m | 10 m | 20√3 m | 40 m | tan 45° = 1, so height = distance.
If sin θ = 3/5 and θ is acute, what is tan θ? | 3/4 | 4/3 | 4/5 | 5/3 | The triangle is 3-4-5, so tan θ = 3/4.
What is tan 10° × tan 80°? | 1 | 0 | √3 | 2 | tan 80° = cot 10°, and tan × cot = 1.`);
L('probability', 'Basic probability; Coins, dice and cards; Permutations; Combinations', `
Probability: Favourable outcomes ÷ all outcomes. It is always between 0 and 1.
Not happening: P(not A) = 1 − P(A). Use this for "at least one".
Two events: Independent events: multiply. Events that cannot happen together: add.
Totals to know: n coins give 2ⁿ outcomes, two dice give 36, a pack has 52 cards.
Arranging: Order matters: nPr = n!/(n − r)!.
Choosing: Order does not matter: nCr = n! ÷ (r!(n − r)!).`, 'Two coins are tossed. What is the chance of at least one head?', 'There are 4 outcomes: HH, HT, TH, TT. | No head happens once, so its chance is 1/4. | At least one head = 1 − 1/4 = 3/4.', 'A team or committee is a choice (C). A queue, word or number is an arrangement (P).');
L('data', 'Tables; Bar, line and pie charts; Mean, median and mode; Data sufficiency', `
Read first: Check the title, units and years before any sum.
Pie charts: 360° is 100%, so 1% = 3.6°.
Mean: Sum of values ÷ number of values.
Median: The middle value after sorting. With an even count, average the two middle ones.
Mode: The value that appears most often. For many data sets, mode ≈ 3 × median − 2 × mean.
Growth: Percent growth = increase ÷ earlier value × 100.`, 'In a pie chart, rent takes 72°. The income is ₹30,000. How much is the rent?', '72° ÷ 360° = 1/5 of the income. | 30,000 ÷ 5 = 6,000. | The rent is ₹6,000.', 'Compare fractions by rough size. Exact division is rarely needed.', `
What is the median of 7, 3, 9, 5 and 11? | 7 | 9 | 5 | 6 | Sorted: 3, 5, 7, 9, 11. The middle value is 7.
In a pie chart, 25% is shown by what angle? | 90° | 25° | 45° | 100° | 25 × 3.6° = 90°.
Sales rose from 400 to 500 units. What was the growth? | 25% | 20% | 100% | 80% | 100 ÷ 400 × 100 = 25%.
What is the mode of 2, 4, 4, 5, 4, 7, 5? | 4 | 5 | 2 | 7 | 4 appears three times, more than any other value.`);
L('calculus', 'Limits; Derivatives; Maxima and minima; Integration; Area under curves', `
Limits: As x → 0, sin x ÷ x → 1 and (eˣ − 1) ÷ x → 1, with x in radians.
Derivatives: xⁿ → nxⁿ⁻¹, sin x → cos x, cos x → −sin x, eˣ → eˣ, ln x → 1/x.
Rules: Product: (uv)′ = u′v + uv′. Quotient: (u/v)′ = (u′v − uv′)/v².
Maxima and minima: Solve f′(x) = 0. If f″ is below 0 it is a maximum, above 0 a minimum.
Integrals: ∫xⁿ dx = xⁿ⁺¹/(n + 1) + C for n ≠ −1, and ∫(1/x) dx = ln|x| + C.`, 'Find the greatest value of 6x − x².', 'The derivative is 6 − 2x, which is 0 at x = 3. | The second derivative is −2, so this is a maximum. | The value is 18 − 9 = 9.', 'Differentiate your answer to check an integral.', `
What is the derivative of x³ + 2x? | 3x² + 2 | 3x² | x² + 2 | 3x + 2 | Differentiate each term: 3x² and 2.
What is the limit of sin x ÷ x as x → 0? | 1 | 0 | Infinity | −1 | This is a standard limit, with x in radians.
What is ∫2x dx? | x² + C | 2 + C | 2x² + C | x + C | The derivative of x² is 2x.
Where does x² − 4x + 7 have its least value? | x = 2 | x = 4 | x = 0 | x = −2 | 2x − 4 = 0 gives x = 2.`);
L('vectors', 'Matrices and determinants; Vectors; Straight lines; Circles and conics; 3D geometry', `
Determinant: For a 2 × 2 matrix with rows (a, b) and (c, d), it is ad − bc. No inverse exists when it is 0.
Multiplying matrices: Columns of the first must equal rows of the second. AB and BA usually differ.
Dot product: a · b = |a||b| cos θ. It is 0 when the vectors are perpendicular.
Cross product: |a × b| = |a||b| sin θ. It is 0 when they are parallel.
Lines: Slope = (y₂ − y₁)/(x₂ − x₁). Parallel lines have equal slopes, and perpendicular slopes multiply to −1.
Distance: √((x₂ − x₁)² + (y₂ − y₁)²). A circle is (x − h)² + (y − k)² = r².`, 'Are the vectors 2i + 3j and 3i − 2j perpendicular?', 'Dot product = 2 × 3 + 3 × (−2). | That is 6 − 6 = 0. | Yes, they are perpendicular.', 'Work out a dot product before looking for any angle.', `
What is the determinant of the matrix with rows (3, 2) and (4, 5)? | 7 | 23 | 15 | 8 | 3 × 5 − 2 × 4 = 7.
What is the distance between (0, 0) and (6, 8)? | 10 | 14 | 7 | 100 | √(36 + 64) = 10.
What is the slope of a line perpendicular to y = 2x + 1? | −1/2 | 2 | −2 | 1/2 | The slopes multiply to −1.
What is the magnitude of 3i + 4j? | 5 | 7 | 25 | 1 | √(9 + 16) = 5.`);

// Reasoning
L('analogy', 'Word pairs; Number pairs; Letter pairs; Same relation', `
Say it in a sentence: Turn the first pair into a sentence, then use the same sentence for the second.
Common links: Tool and worker, part and whole, animal and young, country and capital, cause and effect.
Numbers: Check squares, cubes, ×n + k and digit sums.
Letters: Write positions (A = 1 to Z = 26) and look for the shift. Opposite letters add to 27.
Direction: Keep the order. Doctor : hospital is not the same as hospital : doctor.`, '6 : 42 :: 8 : ?', '42 = 6 × 7, so the rule is n × (n + 1). | 8 × 9 = 72. | The answer is 72.', 'If two options fit, make your sentence more exact.');
L('odd-one', 'Odd word; Odd number; Odd letter group; Odd pair', `
Find the group first: Work out what most of the items share, then pick the one that does not.
Words: Think of type, use, place and material.
Numbers: Check primes, squares, cubes, odd or even, and divisibility.
Letters: Compare the gaps between letters, and count vowels.
Pairs: Test the same rule on each pair.`, 'Which is the odd one out: 27, 64, 125, 144?', '27 = 3³, 64 = 4³, 125 = 5³. | 144 = 12² and is not a cube. | 144 is the odd one.', 'Do not stop at the first difference. The rule must hold for all the others.');
L('series', 'Number series; Letter series; Missing term; Wrong term', `
Differences: Write the gaps first. If they are not constant, write the gaps of the gaps.
Multiplying: If terms grow fast, test ×2, ×3 or ×n + k.
Squares and cubes: Look for terms just above or below n² or n³.
Two series in one: If the terms rise and fall, split them into odd and even places.
Letters: Change letters to numbers and use the same checks.`, 'What comes next: 3, 7, 15, 31, ?', 'The gaps are 4, 8, 16, so they double. | The next gap is 32. | 31 + 32 = 63.', 'Check your rule on every term before you choose.');
L('coding', 'Letter shifts; Reverse alphabet; Number codes; Coded sentences', `
Positions: Remember E = 5, J = 10, O = 15, T = 20, Y = 25.
Shifts: Compare each letter with its code. The shift may be fixed or may grow.
Reverse alphabet: A ↔ Z, B ↔ Y. The two positions add to 27.
Number codes: Try the sum of positions, or positions written side by side.
Coded sentences: Find a word that two sentences share, and the code they share.`, 'If CAT is written as FDW, how is DOG written?', 'C → F, A → D, T → W: each letter moves 3 ahead. | D → G, O → R, G → J. | DOG is written GRJ.', 'Also check whether the word was reversed before the shift.');
L('blood', 'Family tree; Pointing to a photo; Coded relations', `
Draw it: Use one line per generation, + for male and − for female.
Start from "my": In photo questions, start with the last "my" and work backwards.
Key relations: Father's or mother's brother is an uncle. A sibling's son is a nephew.
In-laws: A spouse's father is a father-in-law. A sister's husband is a brother-in-law.
Do not guess: A name does not tell you whether someone is male or female.`, 'Pointing to a boy, Rita says, "He is the son of my father\'s only daughter." How is the boy related to Rita?', 'Her father\'s only daughter is Rita herself. | The boy is the son of Rita. | He is her son.', 'Replace phrases such as "my father\'s only daughter" with a person straight away.');
L('direction', 'Turns; Shortest distance; Shadows', `
Compass: Clockwise: north, east, south, west. A right turn moves one step clockwise.
Draw every move: Put north at the top and mark each distance.
Shortest distance: Use a² + b² = c² on the total north-south and east-west moves.
Shadows: Morning sun is in the east, so shadows fall west. In the evening they fall east.
Angles: 45° clockwise from north is north-east.`, 'Amit walks 6 km north, turns right and walks 8 km. How far is he from the start?', 'The moves are 6 km north and 8 km east. | √(36 + 64) = √100. | He is 10 km away, to the north-east.', 'Left and right depend on the way the person is facing, not on you.');
L('syllogism', 'All, some and no; Venn diagrams; Possibility; Either-or', `
All A are B: Draw A inside B. "Some B are A" is also true, but "All B are A" may not be.
Some A are B: The circles overlap. "Some B are A" is true.
No A is B: The circles stay apart. "No B is A" is true.
Joining: All + All = All. All + No = No. Some + All = Some. Some + Some gives nothing certain.
Must be true: A conclusion follows only if it is true in every possible diagram.
Venn questions: For two groups, total = A + B − both.`, 'All pens are books. All books are toys. Is "Some toys are pens" true?', 'Pens sit inside books, and books inside toys. | So every pen is a toy. | Some toys are pens, so it is true.', 'Ignore what you know about the real world. Use only the statements.');
L('arrangement', 'Rows; Circles; Floors and boxes; Ranking; Puzzles', `
Start with fixed facts: Place the clues that give an exact position first.
Rows: Total = left rank + right rank − 1.
Circles facing the centre: Right is anticlockwise and left is clockwise.
Two cases: If a clue allows two places, draw both and cross out the one that fails.
Negative clues: Use "not next to" clues at the end.`, 'In a row, Ravi is 9th from the left and 14th from the right. How many people are there?', 'Total = left + right − 1. | 9 + 14 − 1. | There are 22 people.', 'Read all the clues once before you draw anything.');
L('critical', 'Statement and assumption; Statement and conclusion; Strong and weak arguments; Course of action; Cause and effect', `
Assumption: Something unstated that must be true for the statement to make sense. If denying it breaks the statement, it is an assumption.
Conclusion: Must follow from the statement alone, with no outside facts.
Strong argument: Directly about the question, and practical. Emotion or a single example is weak.
Course of action: It should ease the problem, be possible and not be extreme.
Warning words: Be careful with "only", "all", "never" and "always".`, 'Statement: "Take an umbrella; it may rain." Is "An umbrella protects from rain" assumed?', 'Suppose umbrellas did not protect from rain. | Then the advice would make no sense. | So it is an assumption.', 'Choose what must be true, not what is probably true.', `
Statement: "Use our app to learn English at home." Which is assumed? | People want to learn English at home | The app is free | Schools teach English badly | Everyone has learnt English | The offer makes sense only if some people want this.
"Should plastic bags be banned? Yes, they clog drains and harm animals." What kind of argument is this? | Strong, because it is direct and practical | Weak, because it is emotional | Weak, because it is off the topic | Neither | It gives a direct and important reason.
A bridge has developed cracks. Which action is best? | Close it to heavy vehicles and inspect it | Ignore it until next year | Demolish every bridge in the state | Blame the drivers | It deals with the danger, and it is practical and not extreme.
Statement: "All selected candidates are graduates. Meera was selected." What follows? | Meera is a graduate | All graduates were selected | Meera topped the exam | Only Meera was selected | Meera is one of the selected candidates, and all of them are graduates.`);
L('math-ops', 'Changed symbols; Clocks; Calendars; Inequalities', `
Changed symbols: Rewrite the whole sum with the new symbols, then use the normal order of operations.
Clock angle: Angle = |30 × hours − 5.5 × minutes|. If it is over 180°, subtract it from 360°.
Clock hands: They meet 22 times a day and form a right angle 44 times.
Odd days: Divide days by 7. An ordinary year has 1 odd day and a leap year has 2.
Leap years: Divisible by 4. Century years must be divisible by 400.
Inequalities: Join only signs that point the same way. A > B ≥ C gives A > C.`, 'What is the angle between the hands at 3:30?', '|30 × 3 − 5.5 × 30| = |90 − 165|. | That is 75. | The angle is 75°.', '1 January and 31 December fall on the same weekday in an ordinary year.');
L('figures', 'Figure series; Mirror and water images; Paper folding; Hidden figures; Cubes and dice', `
Series: Follow one part at a time: its turn, its place and its shading.
Mirror image: Left and right swap. Top and bottom stay.
Water image: Top and bottom swap. Left and right stay.
Dice: Opposite faces are never seen together. If one face shows in two views, move round it in the same direction to compare.
Painted cubes: Cut into n × n × n: 3 faces painted = 8, 2 faces = 12(n − 2), 1 face = 6(n − 2)², none = (n − 2)³.
Paper folding: Unfold one step at a time and mirror the holes across each fold.`, 'A painted cube is cut into 27 equal cubes. How many have exactly two painted faces?', '27 = 3³, so n = 3. | Two painted faces = 12 × (n − 2). | 12 × 1 = 12 cubes.', 'Rule out options using one clear feature, such as a dot or an arrow.');

// English
L('synonyms', 'Words with the same meaning; Shades of meaning; Words in context', `
Roots help: bene = good, mal = bad, ambi = both, chron = time, loqu = speak.
Match the word type: A noun needs a noun, and an adjective needs an adjective.
Feel the tone: Decide if the word is positive, negative or neutral, then drop the options that do not match.
Words asked often: Candid = frank, frugal = thrifty, lucid = clear, obsolete = outdated, prudent = wise.
In a sentence: Put each option in the sentence. The meaning must stay the same.`, 'Choose the synonym of ABUNDANT: scarce, plentiful, narrow, costly.', 'Abundant means "in large supply". | Scarce is the opposite; narrow and costly do not fit. | The answer is plentiful.', 'Learn ten words a day, each with a sentence of your own.');
L('antonyms', 'Opposite words; Opposites made with prefixes; Words in context', `
Meaning first: Say the meaning to yourself, then its opposite, then look at the options.
The trap: A synonym is often placed among the options. Read the question again.
Prefixes: un-, in-, im-, ir-, dis- and non- often make opposites: legal and illegal, regular and irregular.
False prefixes: Invaluable means very valuable, and flammable and inflammable mean the same.
Pairs asked often: Expand and contract, transparent and opaque, optimist and pessimist, humble and proud.`, 'Choose the antonym of HOSTILE: angry, friendly, remote, strict.', 'Hostile means "unfriendly". | Angry is close to it, so it is the trap. | The answer is friendly.', 'Circle the word "opposite" in the question.');
L('idioms', 'Common idioms; Phrasal verbs; Meaning in a sentence', `
Not word by word: An idiom means something different from its separate words.
Everyday idioms: Once in a blue moon = rarely. A piece of cake = very easy. Break the ice = start a conversation.
Work idioms: Burn the midnight oil = study late. Cut corners = do something cheaply or badly. Call it a day = stop working.
Trouble idioms: In hot water = in trouble. Let the cat out of the bag = reveal a secret. Spill the beans = the same.
Phrasal verbs: Call off = cancel. Put off = postpone. Give in = surrender. Look into = investigate.`, 'What does "to bury the hatchet" mean?', 'A hatchet is a small axe, a sign of fighting. | Burying it means putting the fight away. | It means to make peace.', 'The option that explains the words literally is usually wrong.');
L('one-word', 'People; Study of; Killing; Fear; Government', `
Study (-logy): Ornithology = birds, entomology = insects, etymology = word origins, seismology = earthquakes.
Killing (-cide): Homicide = a person, fratricide = a brother, genocide = a whole people, regicide = a king.
Fear (-phobia): Acrophobia = heights, hydrophobia = water, claustrophobia = closed spaces, xenophobia = foreigners.
Rule (-cracy, -archy): Democracy = the people, autocracy = one person, oligarchy = a few, anarchy = no government.
People: Atheist = does not believe in God. Polyglot = speaks many languages. Philanthropist = helps people with money.`, 'Give one word for "a person who can use both hands equally well".', 'Ambi means both. | Dexter is linked to skill with the hand. | The word is ambidextrous.', 'Learn the endings. One root answers many questions.');
L('errors', 'Subject and verb; Tenses; Articles; Prepositions; Pronouns; Comparison', `
Subject and verb: The verb agrees with the main subject: "The list of items is long." Each, every and either take a singular verb.
Neither-nor, either-or: The verb agrees with the nearer subject.
Tenses: Use the simple past with a finished time: "I met her yesterday", not "have met".
Prepositions: Senior to, prefer to, married to, die of (a disease), good at.
Comparison: Do not double it: "better", not "more better". Use "than any other".
No plural: Information, furniture, advice, luggage and equipment.`, 'Find the error: "One of my friend / is going / to Delhi / tomorrow."', 'After "one of", the noun must be plural. | It should be "One of my friends". | The error is in the first part.', 'Check the verb first. It is the most common error.');
L('fill-blanks', 'Right word; Prepositions; Connectors; Cloze passages', `
Read it all: Read the full sentence or passage before you look at the options.
Look for signals: "But", "although" and "however" show a contrast. "So" and "because" show a link.
Grammar cut: Drop the options that do not fit the grammar, then choose by meaning.
Word partners: Commit a crime, make an effort, take a risk, pay attention.
Cloze: Do the easy blanks first. They often explain the hard ones.`, 'Although he was tired, he ___ to finish the work. (managed / refused / failed / forgot)', '"Although" shows a contrast with being tired. | So he did finish the work. | The answer is managed.', 'Read the finished sentence once more in your head.');
L('comprehension', 'Main idea; Facts; Inference; Tone; Word meaning', `
Questions first: Read the questions quickly, then the passage, so you know what to look for.
Main idea: It covers the whole passage. An option about one paragraph is too narrow.
Facts: Go back and find the line. Do not answer from memory.
Inference: Choose what the passage supports, even if it is not stated. Do not add outside knowledge.
Word meaning: Put each option back in the line where the word is used.`, 'A passage says: "Few villages had wells, so women walked for hours each day." What can you infer?', 'The passage links few wells to long walks. | So the walks were for water. | Water was hard to get in most villages.', 'Extreme options with "all", "never" or "only" are often wrong.');
L('jumble', 'Sentence parts; Sentences in a paragraph; First and last given', `
Find the opener: It names the subject in full and has no "he", "this" or "but".
Pronouns: "He", "it" and "they" come after the noun they stand for.
Fixed pairs: Join two parts that must go together, then drop the options that split them.
Time and cause: Follow the dates, first-then-finally, and cause before effect.
Articles: "A man" comes before "the man".`, 'Order these: P: He opened it slowly. Q: Inside was an old letter. R: Rahul found a box.', 'R names Rahul and the box, so it is first. | P uses "he" and "it", so it follows. | Q needs the open box. The order is RPQ.', 'Use the options. Often one sure pair is enough.');
L('voice', 'Active and passive; Direct and indirect speech', `
Passive: Object + form of "be" + past participle + by + subject. The tense stays the same.
Examples: Writes → is written. Is writing → is being written. Has written → has been written. Will write → will be written.
Indirect speech: After a past verb, move the tense back: is → was, will → would, has → had.
Time words: Now → then, today → that day, tomorrow → the next day, here → there.
Questions: Use "asked", then "if" or the question word, then normal word order.
No change: General truths keep the present tense.`, 'Change to passive: "The teacher is teaching the students."', 'The object, "the students", comes first. | "Is teaching" becomes "are being taught", because students is plural. | The students are being taught by the teacher.', 'First check that the tense matches. It removes most wrong options.', `
Change to passive: "She wrote a letter." | A letter was written by her. | A letter is written by her. | A letter has been written by her. | A letter was being written by her. | Simple past becomes was + past participle.
Change to indirect speech: He said, "I am tired." | He said that he was tired. | He said that I am tired. | He said that he is being tired. | He says that he was tired. | "I am" becomes "he was" after a past verb.
Change to passive: "They will build a bridge." | A bridge will be built by them. | A bridge is built by them. | A bridge would be built by them. | A bridge will build them. | Will build becomes will be built.`);
L('spelling', 'Misspelt words; Correct spelling; Confusing pairs', `
ie or ei: Usually i before e, except after c: believe, receive. Weird and seize are exceptions.
Double letters: Accommodate, committee, embarrass, occurrence, possession.
Silent letters: Government, February, pneumonia, rhythm.
Often wrong: Separate, definitely, maintenance, privilege, necessary, calendar.
-ance or -ence: Learn these in pairs: attendance and existence, maintenance and independence.`, 'Which is correct: accomodate, accommodate, acommodate, accommadate?', 'The word has two c letters and two m letters. | Only one option has both. | The answer is accommodate.', 'Keep a list of the words you get wrong and write each one five times.');

// General knowledge
L('history', 'Ancient India; Medieval India; Modern India; Freedom movement', `
Indus Valley: About 2500 to 1900 BCE at its peak. Harappa, Mohenjo-daro, Lothal (dockyard) and Dholavira.
Ancient rulers: Chandragupta Maurya founded the Maurya empire. Ashoka fought the Kalinga war in about 261 BCE. The Gupta age is known for art and science.
Medieval dates: First Battle of Panipat 1526 (Babur), Second 1556 (Akbar), Third 1761 (the Marathas lost to Abdali).
British rule: Plassey 1757, Buxar 1764, the Revolt of 1857, and Crown rule from 1858.
Freedom movement: Congress formed 1885, Partition of Bengal 1905, Jallianwala Bagh 1919, Non-Cooperation 1920, Dandi March 1930, Quit India 1942.
Independence: India became independent on 15 August 1947.`, 'Put in order: Dandi March, Quit India, Non-Cooperation.', 'Non-Cooperation began in 1920. | The Dandi March was in 1930. | Quit India was in 1942, so the order is Non-Cooperation, Dandi March, Quit India.', 'Learn events on a timeline. Many questions ask for the order.');
L('geography', 'Physical geography; Rivers and mountains; Climate and soils; Indian states; World geography', `
Position: The Tropic of Cancer (23½° N) passes through 8 Indian states. Indian time is set at 82½° E.
Rivers: The Ganga is the longest river in India. The Godavari is the longest in the peninsula. The Narmada and Tapi flow west.
Mountains: The Himalaya are young fold mountains. The Aravalli are among the oldest ranges.
Monsoon: The south-west monsoon, June to September, brings most of India's rain.
Soils: Alluvial soil covers the northern plains. Black soil suits cotton. Laterite forms where rain is heavy.
Layers of air: From the ground up: troposphere, stratosphere, mesosphere, thermosphere.`, 'Which of these flows into the Arabian Sea: Godavari, Narmada, Krishna or Mahanadi?', 'Most large peninsular rivers flow east to the Bay of Bengal. | The Narmada and Tapi flow west. | The answer is the Narmada.', 'Study with a map. Mark each river, pass and park as you read it.');
L('polity', 'Constitution; Rights and duties; Parliament; President and courts; Local government', `
Constitution: Adopted on 26 November 1949 and in force from 26 January 1950. B. R. Ambedkar chaired the Drafting Committee.
Rights and duties: Fundamental Rights are in Articles 12 to 35, Directive Principles in 36 to 51, Fundamental Duties in 51A.
Parliament: The President, the Lok Sabha and the Rajya Sabha. A money bill (Article 110) starts only in the Lok Sabha.
Emergency: Article 352 national, 356 President's Rule in a state, 360 financial.
Article 32: Lets people go to the Supreme Court to protect Fundamental Rights.
Key amendments: 42nd (1976) added "socialist" and "secular". 73rd and 74th (1992) covered panchayats and municipalities. 101st brought GST.`, 'Which writ asks an authority to bring a detained person before the court?', 'There are five writs. Mandamus orders a duty to be done. | Habeas corpus means "you may have the body". | The answer is habeas corpus.', 'Make a one-page list of important Articles and read it every week.');
L('economy', 'National income; Banking and RBI; Budget and taxes; Inflation; Planning', `
National income: GDP counts what is produced inside the country. GNP adds net income from abroad.
RBI: Set up in 1935 and nationalised in 1949. It issues notes and sets the repo rate.
Repo rate: The rate at which RBI lends to banks for a short time. Raising it helps to slow inflation.
CRR and SLR: CRR is cash that banks keep with RBI. SLR is what they keep in cash, gold or approved securities.
Taxes: Income tax is direct. GST, which began on 1 July 2017, is indirect.
Deficit: Fiscal deficit = total spending − total receipts without borrowing.`, 'RBI raises the repo rate. What usually happens to loans?', 'Banks pay more to borrow from RBI. | They pass this on to customers. | Loans become costlier, and spending slows.', 'Read the main points of the latest Budget and Economic Survey before the exam.');
L('science', 'Physics in daily life; Chemistry in daily life; Human body; Diseases and vitamins', `
Units: Force = newton, energy = joule, power = watt, pressure = pascal, current = ampere.
Light and sound: Light travels at about 3 × 10⁸ m/s in a vacuum. Sound needs a medium and cannot cross a vacuum.
Acids and bases: Below pH 7 is acidic and above 7 is basic. Blood is about 7.4.
Common names: Baking soda = sodium bicarbonate. Washing soda = sodium carbonate. Quicklime = calcium oxide.
Vitamins: Lack of A causes night blindness, B1 beriberi, C scurvy, D rickets.
Diseases: Malaria is caused by Plasmodium, a protozoan. TB is bacterial. Measles and dengue are viral.`, 'Which vitamin does the skin make in sunlight, and what does its lack cause?', 'Sunlight on the skin makes vitamin D. | It helps the body take in calcium. | Its lack causes rickets in children.', 'Learn causes, units and common names as tables.');
L('environment', 'Ecosystems; Pollution; Climate change; Protected areas; Laws and agreements', `
Food chains: About 10% of the energy passes to the next level.
Greenhouse gases: Water vapour, carbon dioxide, methane, nitrous oxide and ozone trap heat.
Ozone layer: It lies in the stratosphere and blocks harmful UV rays. The Montreal Protocol (1987) limits gases that damage it.
Protected areas: India's first national park is Jim Corbett (1936). Project Tiger began in 1973.
Laws: Wildlife Protection Act 1972, Forest Conservation Act 1980, Environment Protection Act 1986.
Agreements: Ramsar = wetlands, CITES = wildlife trade, Kyoto and Paris = climate.`, 'Grass has 10,000 J of energy. How much reaches an animal that eats grass-eaters?', 'Each step passes on about 10%. | Grass-eaters get 1,000 J. | The next animal gets about 100 J.', 'When a park is in the news, note its state and its main animal.');
L('culture', 'Dances; Music; Festivals; Monuments; Religions', `
Classical dances: Bharatanatyam (Tamil Nadu), Kathak (north India), Kathakali and Mohiniyattam (Kerala), Kuchipudi (Andhra Pradesh), Odissi (Odisha), Manipuri (Manipur), Sattriya (Assam).
Folk dances: Bihu (Assam), Garba (Gujarat), Bhangra (Punjab), Ghoomar (Rajasthan), Lavani (Maharashtra).
Music: Hindustani in the north, Carnatic in the south.
Temple styles: Nagara in the north, Dravida in the south, Vesara a mix of both.
Buddhism and Jainism: The Buddha gave his first sermon at Sarnath. Mahavira was the 24th Tirthankara.
Monuments: Sanchi Stupa, Ajanta and Ellora caves, and the Konark Sun Temple are World Heritage Sites.`, 'Sattriya dance belongs to which state?', 'It grew in the Sattras, the monasteries set up by Sankardeva\'s followers. | These are in Assam. | The answer is Assam.', 'Learn dance, state and a famous artist together.');
L('sports', 'Tournaments and cups; Players; Terms; Venues; Olympics', `
Cups: Ranji and Duleep Trophy = cricket. Santosh Trophy and Durand Cup = football. Thomas Cup = men's badminton, Uber Cup = women's. Davis Cup = men's tennis.
Players in a team: Cricket, football and hockey 11. Kabaddi 7. Volleyball 6. Basketball 5.
Olympics: The modern Games began in Athens in 1896 and are held every four years.
India at the Olympics: Eight men's hockey gold medals. Abhinav Bindra (shooting, 2008) and Neeraj Chopra (javelin, Tokyo) won individual golds.
Terms: Grand Slam = tennis, checkmate = chess, birdie = golf, penalty corner = hockey, smash = badminton.`, 'The Santosh Trophy is linked to which sport?', 'State football teams of India play for it. | Do not mix it with the Ranji Trophy, which is cricket. | The answer is football.', 'Keep a monthly list of winners. Recent events come up most.');
L('awards', 'Civilian awards; Gallantry awards; Nobel Prize; Books and authors; Famous people', `
Civilian awards: Bharat Ratna is the highest, then Padma Vibhushan, Padma Bhushan and Padma Shri.
Gallantry: Param Vir Chakra is the highest in war, Ashok Chakra the highest in peace.
Sports awards: Khel Ratna and Arjuna Award for players, Dronacharya Award for coaches.
Nobel Prize: Tagore won for Literature in 1913 and C. V. Raman for Physics in 1930.
Other fields: Jnanpith = Indian literature, Booker = fiction, Oscar = film, Grammy = music, Dadasaheb Phalke = Indian cinema.
Books: Discovery of India by Nehru, Wings of Fire by Kalam, Gitanjali by Tagore.`, 'Which award is given to sports coaches in India?', 'Arjuna and Khel Ratna are for players. | Drona was the teacher in the Mahabharata. | The answer is the Dronacharya Award.', 'Revise this year\'s Padma, Nobel and film awards in the last month.');
L('defence', 'Armed forces; Ranks; Missiles and weapons; Exercises; Space missions', `
Command: The President is the Supreme Commander. The Chief of Defence Staff post was created in 2019.
Equal ranks: Colonel (Army) = Captain (Navy) = Group Captain (Air Force).
Officer ranks in the Air Force: Flying Officer, Flight Lieutenant, Squadron Leader, Wing Commander, Group Captain, Air Commodore, Air Vice Marshal, Air Marshal, Air Chief Marshal.
Missiles: Agni and Prithvi = surface to surface. Akash = surface to air. Nag = anti-tank. BrahMos = a cruise missile made with Russia.
Space: ISRO was formed in 1969. Aryabhata, the first Indian satellite, was launched in 1975. Chandrayaan-3 landed near the Moon's south pole on 23 August 2023.
Paramilitary: BSF guards the Pakistan and Bangladesh borders, ITBP the China border, SSB the Nepal and Bhutan borders.`, 'Which Army rank is equal to a Wing Commander?', 'A Group Captain equals a Colonel. | One step below are Wing Commander and Lieutenant Colonel. | The answer is Lieutenant Colonel.', 'For each military exercise in the news, note the partner country and the service.');
L('current', 'National news; World news; Appointments; Summits; Schemes and reports', `
How far back: Cover at least the last 6 months. Many exams go back a year.
What to note: Who, what, where and when. Exams ask for facts, not opinions.
Main types: Appointments, summits and hosts, schemes and ministries, reports and who publishes them, awards, sports, important days.
World bodies: UN in New York, WHO and WTO in Geneva, IMF and World Bank in Washington DC, UNESCO in Paris.
Groups: Learn the members and next hosts of BRICS, G20, SAARC, ASEAN and Quad.
Routine: Read one newspaper for 30 minutes, write 10 lines, and revise every Sunday.`, 'You read that a country will host the next G20 summit. What should you write down?', 'The host country and city. | The dates and the theme. | The previous host and the next one, because these are asked together.', 'Past papers show the type of question. The facts here change, so check them near your exam.');
L('computer', 'Hardware; Software; Memory; Internet; Shortcuts and safety', `
Units: 8 bits = 1 byte, 1,024 bytes = 1 KB, then MB, GB and TB.
Memory: RAM is lost when the power goes off. ROM stays.
CPU: It has the arithmetic logic unit, the control unit and registers.
Devices: Input: keyboard, mouse, scanner. Output: monitor, printer, speaker.
Software: System software runs the computer, such as Windows and Linux. Application software does a job, such as Word and Excel.
Shortcuts: Ctrl + C copy, Ctrl + X cut, Ctrl + V paste, Ctrl + Z undo, Ctrl + P print, F5 refresh.
Safety: Phishing tricks you into giving passwords. A firewall blocks unwanted traffic.`, 'Which memory loses its data when the computer is switched off?', 'ROM keeps its data without power. | A hard disk also keeps its data. | RAM loses it, so the answer is RAM.', 'Learn full forms: HTTP, URL, CPU, RAM, LAN and PDF.');

// Science subjects
L('mechanics', 'Motion; Laws of motion; Work, energy and power; Gravitation; Pressure', `
Motion: v = u + at, s = ut + ½at², v² = u² + 2as.
Newton's laws: 1: a body keeps its state unless a force acts. 2: F = ma. 3: every action has an equal and opposite reaction.
Energy: Kinetic = ½mv², potential = mgh. Power = work ÷ time.
Momentum: p = mv. The total stays the same when no outside force acts.
Gravity: g is about 9.8 m/s². Mass is the same everywhere, but weight on the Moon is about one sixth.
Fluids: Pressure = force ÷ area. The upward push on a body equals the weight of fluid it moves aside.`, 'A 2 kg ball moves at 3 m/s. Find its kinetic energy.', 'KE = ½mv². | ½ × 2 × 9 = 9. | It is 9 J.', 'Write the units at each step. They show if the formula is wrong.', `
What force gives a 5 kg body an acceleration of 4 m/s²? | 20 N | 9 N | 1.25 N | 80 N | F = ma = 5 × 4.
If the speed of a body doubles, its kinetic energy becomes: | 4 times | 2 times | 8 times | half | Kinetic energy depends on v².
A person of mass 60 kg goes to the Moon. The mass there is: | 60 kg | 10 kg | 360 kg | 0 kg | Mass does not change. Weight does.
Why does a rocket move up when gas rushes down? | Newton's third law | Newton's first law | Archimedes' principle | Pascal's law | The action of the gas gives an equal and opposite reaction.`);
L('heat', 'Temperature scales; Transfer of heat; Change of state; Laws of thermodynamics', `
Scales: K = °C + 273 and °F = (9/5)°C + 32. The two scales match at −40°.
Transfer: Conduction in solids, convection in liquids and gases, radiation with no medium.
Heat needed: Q = mcΔT. Water has a high specific heat, so it warms slowly.
Latent heat: Heat that changes the state while the temperature stays the same.
First law: Heat given = rise in internal energy + work done by the system.
Expansion: Most things expand on heating. Water is densest at 4 °C.`, 'Change 37 °C to Fahrenheit.', '(9/5) × 37 = 66.6. | 66.6 + 32 = 98.6. | It is 98.6 °F.', 'Steam burns more than boiling water because of latent heat.', `
How does heat from the Sun reach the Earth? | Radiation | Conduction | Convection | Evaporation | Space is almost empty, and only radiation needs no medium.
What is 27 °C in kelvin? | 300 K | 246 K | 27 K | 327 K | 27 + 273 = 300.
At what temperature is water densest? | 4 °C | 0 °C | 100 °C | −4 °C | Water contracts until 4 °C and expands below it.
What happens to the temperature of ice while it melts? | It stays the same | It rises | It falls | It rises, then falls | The heat goes into changing the state.`);
L('electricity', 'Current and resistance; Circuits; Power; Magnetism; Induction', `
Ohm's law: V = IR.
Series: R = R₁ + R₂. The current is the same in each.
Parallel: 1/R = 1/R₁ + 1/R₂. The voltage is the same across each.
Power: P = VI = I²R = V²/R. One unit on the bill = 1 kWh.
Fuse: A thin wire that melts when the current is too high. It goes in the live wire.
Induction: A changing magnetic field makes a current. Generators and transformers use this.`, 'Two 6 Ω resistors are joined in parallel. Find the total.', '1/R = 1/6 + 1/6 = 2/6. | R = 6/2. | It is 3 Ω.', 'In parallel, the total is always less than the smallest resistor.', `
A 12 V battery drives a current through 4 Ω. What is the current? | 3 A | 48 A | 8 A | 0.33 A | I = V/R = 12/4.
What is the total of 3 Ω and 5 Ω in series? | 8 Ω | 2 Ω | 15 Ω | 1.875 Ω | Add resistors in series.
A 1,000 W heater runs for 3 hours. How many units does it use? | 3 | 3,000 | 0.33 | 30 | 1 kW × 3 h = 3 kWh.
Which device changes mechanical energy into electrical energy? | Generator | Motor | Transformer | Fuse | A motor does the opposite.`);
L('optics', 'Reflection and mirrors; Refraction and lenses; Eye defects; Sound and waves; Atoms and radioactivity', `
Reflection: Angle of incidence = angle of reflection. A plane mirror gives an upright image of the same size.
Mirrors: Concave: torches and shaving mirrors. Convex: rear-view mirrors, because they show a wider area.
Refraction: Light bends towards the normal when it enters a denser medium.
Eye defects: Short sight is corrected with a concave lens, long sight with a convex lens.
Waves: Speed = frequency × wavelength. Sound is fastest in solids.
Radioactivity: Alpha is stopped by paper. Gamma goes deepest.`, 'Why is a convex mirror used as a rear-view mirror?', 'Its image is always upright. | The image is smaller, so more of the road fits in. | It gives a wider view.', 'Total internal reflection explains optical fibres and the shine of diamonds.', `
Which lens corrects short sight? | Concave | Convex | Cylindrical | Bifocal | A concave lens spreads the light so that it meets on the retina.
In which medium is sound fastest? | Steel | Air | Water | Vacuum | Sound travels fastest in solids and not at all in a vacuum.
A wave has frequency 50 Hz and wavelength 4 m. What is its speed? | 200 m/s | 12.5 m/s | 54 m/s | 46 m/s | 50 × 4 = 200.
Optical fibres work by: | Total internal reflection | Scattering | Dispersion | Diffraction | Light keeps reflecting inside the fibre.`);
L('chem-physical', 'Atoms and the mole; States of matter; Solutions; Acids and pH; Rates and equilibrium', `
Atom: Protons (+) and neutrons in the nucleus, electrons (−) outside. Atomic number = protons.
Mass number: Protons + neutrons. Isotopes have the same protons but different neutrons.
Mole: 1 mole = 6.022 × 10²³ particles. Moles = mass ÷ molar mass.
Gas laws: Boyle: PV is constant. Charles: V/T is constant. Together: PV = nRT.
pH: pH = −log[H⁺]. One step is a tenfold change.
Catalyst: It changes the speed of a reaction and is not used up.`, 'How many moles are in 36 g of water?', 'Molar mass of H₂O = 2 + 16 = 18 g. | 36 ÷ 18 = 2. | There are 2 moles.', 'Oxidation is loss of electrons, and reduction is gain.', `
Isotopes of an element differ in the number of: | Neutrons | Protons | Electrons | Charges | The number of protons decides the element.
A gas has volume 4 L at 1 atm. What is the volume at 2 atm and the same temperature? | 2 L | 8 L | 4 L | 1 L | PV is constant: 1 × 4 = 2 × 2.
What is the pH of a neutral solution at 25 °C? | 7 | 0 | 14 | 1 | Below 7 is acidic and above 7 is basic.
How many moles are in 44 g of CO₂? | 1 | 2 | 44 | 0.5 | The molar mass is 12 + 32 = 44 g.`);
L('chem-organic', 'Carbon compounds; Hydrocarbons; Functional groups; Polymers; Fuels', `
Carbon: It forms four bonds and long chains.
Hydrocarbons: Alkanes CₙH₂ₙ₊₂ have single bonds, alkenes CₙH₂ₙ a double bond, alkynes CₙH₂ₙ₋₂ a triple bond.
Groups: −OH alcohol, −CHO aldehyde, −COOH acid, >C=O ketone.
Isomers: The same formula with a different structure.
Everyday compounds: Vinegar has acetic acid. Biogas is mostly methane. LPG is mostly propane and butane.
Polymers: Polythene comes from ethene, PVC from vinyl chloride. Natural rubber is made of isoprene.`, 'What type of hydrocarbon is C₃H₆ if it has an open chain?', 'For n = 3, an alkane would be C₃H₈. | CₙH₂ₙ gives C₃H₆. | It is an alkene, propene.', 'Name a compound from its longest carbon chain.', `
What is the main gas in biogas? | Methane | Ethane | Hydrogen | Butane | Biogas is mostly methane with carbon dioxide.
Which acid is in vinegar? | Acetic acid | Citric acid | Formic acid | Lactic acid | Vinegar is a weak solution of acetic acid.
What is the general formula of alkanes? | CₙH₂ₙ₊₂ | CₙH₂ₙ | CₙH₂ₙ₋₂ | CₙHₙ | Methane, CH₄, fits it with n = 1.
Which group do alcohols have? | −OH | −COOH | −CHO | −NH₂ | Ethanol is C₂H₅OH.`);
L('chem-inorganic', 'Periodic table; Bonding; Metals and ores; Salts and common names', `
Periodic table: 18 groups and 7 periods. Size falls across a period and grows down a group.
Families: Group 1 alkali metals, group 17 halogens, group 18 noble gases.
Bonding: Ionic: electrons are transferred, as in NaCl. Covalent: electrons are shared, as in H₂O.
Ores: Bauxite = aluminium, haematite = iron, galena = lead, cinnabar = mercury.
Alloys: Brass = copper + zinc, bronze = copper + tin, steel = iron + carbon.
Common names: Bleaching powder = CaOCl₂, gypsum = CaSO₄·2H₂O, plaster of Paris = CaSO₄·½H₂O.`, 'Why does sodium form Na⁺ easily?', 'Sodium has 2, 8, 1 electrons. | Losing one electron leaves a full outer shell. | So it readily becomes Na⁺.', 'Mercury is the only metal that is liquid at normal room temperature.', `
Brass is an alloy of copper and: | Zinc | Tin | Iron | Lead | Copper with tin is bronze.
Bauxite is an ore of: | Aluminium | Iron | Copper | Mercury | Aluminium is taken from bauxite.
Which of these is a noble gas? | Argon | Chlorine | Nitrogen | Hydrogen | Noble gases are in group 18.
What kind of bond holds NaCl together? | Ionic | Covalent | Metallic | Hydrogen | Sodium gives an electron to chlorine.`);
L('bio-cell', 'Cell parts; Cell division; Carbohydrates, proteins and fats; Enzymes', `
Two types: Prokaryotes, such as bacteria, have no true nucleus. Eukaryotes do.
Cell parts: Mitochondria release energy, ribosomes make proteins, lysosomes digest waste, the nucleus holds DNA.
Plant cells: They have a cell wall, chloroplasts and a large vacuole.
Division: Mitosis makes 2 identical cells. Meiosis makes 4 cells with half the chromosomes.
Food molecules: Carbohydrates give quick energy, proteins build the body, fats store energy.
Enzymes: Proteins that speed up reactions in the body.`, 'Which cell part would a muscle cell have in large numbers?', 'Muscles need much energy. | Mitochondria release energy from food. | The answer is mitochondria.', 'Robert Hooke named the cell in 1665.', `
Which part of the cell makes proteins? | Ribosome | Lysosome | Vacuole | Cell wall | Ribosomes join amino acids into proteins.
How many cells does meiosis make from one cell? | 4 | 2 | 8 | 1 | Each has half the chromosomes.
Which part is found in plant cells but not in animal cells? | Cell wall | Nucleus | Mitochondria | Ribosome | Animal cells have only a cell membrane.`);
L('bio-human', 'Digestion; Blood and heart; Breathing; Nerves and hormones; Excretion', `
Digestion: It starts in the mouth. Most food is absorbed in the small intestine. The liver makes bile.
Heart: Four chambers. The left side pumps blood rich in oxygen to the body.
Blood: Red cells carry oxygen, white cells fight infection, platelets help clotting.
Blood groups: O negative can be given to anyone in an emergency. AB positive can receive from anyone.
Hormones: Insulin (pancreas) lowers blood sugar. Thyroxine needs iodine. Adrenaline prepares the body for danger.
Skeleton and kidneys: An adult has 206 bones. Kidneys filter blood in units called nephrons.`, 'Lack of which hormone causes diabetes, and where is it made?', 'Diabetes is high blood sugar. | Insulin lowers blood sugar. | It is made in the pancreas.', 'Learn each organ with its job and one disease.', `
Which blood cells carry oxygen? | Red blood cells | White blood cells | Platelets | Plasma cells | Their haemoglobin binds oxygen.
What is the filtering unit of the kidney called? | Nephron | Neuron | Alveolus | Villus | Each kidney has about a million nephrons.
Where is bile made? | Liver | Pancreas | Stomach | Gall bladder | The gall bladder only stores it.
How many bones does an adult have? | 206 | 300 | 208 | 186 | Babies have more, and some join as they grow.`);
L('bio-plant', 'Photosynthesis; Transport in plants; Plant hormones; Reproduction; Plant tissues', `
Photosynthesis: Carbon dioxide + water, with light and chlorophyll, gives glucose + oxygen.
Transport: Xylem carries water up. Phloem carries food.
Transpiration: Water leaves as vapour through the stomata, mostly in the leaves.
Hormones: Auxin: growth. Gibberellin: long stems. Ethylene: ripening. Abscisic acid: slows growth.
Flower: The stamen is the male part. The pistil, or carpel, is the female part. After fertilisation the ovary becomes the fruit.
Edible parts: Potato is a stem, carrot is a root, onion is made of leaves.`, 'Why do plants wilt on a hot afternoon?', 'Heat speeds up transpiration. | Roots cannot replace the water fast enough. | The cells lose pressure and the plant droops.', 'Remember: xylem for water, phloem for food.', `
Which gas do plants give out in photosynthesis? | Oxygen | Carbon dioxide | Nitrogen | Hydrogen | The oxygen comes from water.
Which tissue carries water in plants? | Xylem | Phloem | Cortex | Epidermis | Phloem carries food.
Which plant hormone ripens fruit? | Ethylene | Auxin | Gibberellin | Cytokinin | Ethylene is a gas.
A potato is a changed form of: | Stem | Root | Leaf | Fruit | Its "eyes" are buds, which only stems have.`);
L('bio-genetics', 'Mendel\'s laws; DNA and RNA; Chromosomes; Genetic disorders; Evolution', `
Mendel: He studied pea plants. A dominant trait hides a recessive one. The second generation shows 3 : 1.
DNA: A double helix. A pairs with T, and G pairs with C. RNA has U in place of T.
Chromosomes: Humans have 46, in 23 pairs. Females are XX and males XY.
Disorders: Haemophilia and colour blindness are linked to the X chromosome. Down syndrome comes from an extra chromosome 21.
Evolution: Darwin explained it by natural selection.`, 'Two tall pea plants (Tt × Tt) are crossed. What share will be short?', 'The results are TT, Tt, Tt and tt. | Only tt is short. | One in four, or 25%.', 'The father\'s sperm (X or Y) decides the sex of the child.', `
How many chromosomes does a normal human body cell have? | 46 | 23 | 44 | 48 | They form 23 pairs.
In DNA, adenine pairs with: | Thymine | Guanine | Cytosine | Uracil | Uracil replaces thymine only in RNA.
Which plant did Mendel study? | Pea | Wheat | Maize | Rose | Peas grow fast and have clear traits.
Who proposed natural selection? | Charles Darwin | Gregor Mendel | Robert Hooke | Louis Pasteur | He published it in 1859.`);
L('bio-diversity', 'Five kingdoms; Animal groups; Plant groups; Microbes', `
Five kingdoms: Monera, Protista, Fungi, Plantae and Animalia, given by Whittaker.
Order of groups: Kingdom, phylum, class, order, family, genus, species.
Names: A scientific name is genus + species, such as Homo sapiens. Linnaeus began this system.
Vertebrates: Fish, amphibians, reptiles, birds and mammals.
Odd cases: Whales and bats are mammals. The platypus is a mammal that lays eggs.
Microbes: Bacteria are single cells. Viruses reproduce only inside living cells.`, 'Is a bat a bird or a mammal?', 'Birds have feathers and lay eggs. | Bats have hair, give birth and feed milk to their young. | A bat is a mammal.', 'The smaller the group, the more its members have in common.', `
Which of these is a mammal? | Whale | Shark | Penguin | Crocodile | Whales breathe air and feed milk to their young.
Bacteria belong to which kingdom? | Monera | Protista | Fungi | Animalia | They have no true nucleus.
Which group is the smallest? | Species | Genus | Family | Order | Members of a species can breed together.
Who began the two-part naming system? | Linnaeus | Darwin | Mendel | Whittaker | Each name has a genus and a species.`);

// Teaching and law
L('pedagogy', 'Child development; Learning theories; Inclusive classrooms; Assessment', `
Development: It is continuous and follows an order: head to foot, and centre of the body outwards.
Piaget's stages: Sensorimotor (0 to 2), preoperational (2 to 7), concrete operational (7 to 11), formal operational (11 and above).
Vygotsky: Children learn through others. The zone of proximal development is what a child can do with help. That help is called scaffolding.
Kohlberg: Moral thinking grows through three levels.
Assessment: "For learning" happens during teaching. "Of learning" comes at the end.
Inclusion: Every child learns in the same classroom, with support to match the need.`, 'A teacher gives hints, then slowly removes them. What is this called?', 'The child can do the task with help. | The help is reduced as skill grows. | This is scaffolding.', 'Choose the answer that puts the child at the centre and avoids punishment or labels.', `
At which of Piaget's stages does abstract thinking begin? | Formal operational | Sensorimotor | Preoperational | Concrete operational | It begins at about 11 years.
Who gave the idea of the zone of proximal development? | Vygotsky | Piaget | Kohlberg | Skinner | It is what a child can do with help.
A quiz during a lesson, used to improve teaching, is: | Formative assessment | Summative assessment | A placement test | An entrance test | It is assessment for learning.`);
L('research', 'Teaching methods; Types of research; Research steps; Ethics; Communication', `
Levels of teaching: Memory, then understanding, then reflective.
Steps of research: Choose a problem, read past work, form a hypothesis, collect data, analyse, report.
Types: Basic research builds knowledge. Applied research solves a problem. Action research improves one's own practice.
Data: Numbers are quantitative. Words and observations are qualitative.
Sampling: In random sampling, each member has an equal chance of being chosen.
Ethics: Do not copy or invent data. Get consent from the people you study.`, 'A teacher studies her own class to improve reading. What type of research is this?', 'The aim is to improve her own practice. | It deals with a local problem straight away. | It is action research.', 'Learn the order of the research steps. It is asked often.', `
What is a hypothesis? | A statement that can be tested | A proven law | A list of books | The final report | Research tests whether it holds.
Using another person's words without credit is called: | Plagiarism | Sampling | Citation | Validity | Always name your source.
Which sampling gives each member an equal chance? | Simple random sampling | Snowball sampling | Quota sampling | Convenience sampling | The choice is made by chance alone.
A test that measures what it is meant to measure is: | Valid | Reliable | Random | Biased | Reliable means that it gives steady results.`);
L('legal-reasoning', 'Principle and facts; Contract; Tort; Criminal law; Constitution', `
Principle and facts: Apply the given rule to the facts, even if you disagree with it.
Contract: It needs an offer, acceptance, consideration, free consent and people able to agree.
Tort: A civil wrong, such as negligence, that is usually settled with money.
Negligence: A duty of care, a breach of it, and harm caused by the breach.
Crime: It usually needs both a wrongful act and a guilty mind.`, 'Principle: a contract with a minor is void. Ravi, 16, signs to sell his bike. Is he bound?', 'Ravi is under 18, so he is a minor. | The principle says such a contract is void. | He is not bound.', 'Do not add facts. Everything you need is in the question.', `
Principle: "Nobody may enter land without permission." Asha crosses a field to save time, without asking. Is she liable? | Yes, she had no permission | No, she caused no damage | No, she was in a hurry | Only if the owner saw her | The principle asks only about permission.
Which is needed for a valid contract? | Free consent | A witness from the police | A stamp in every case | A newspaper notice | Consent obtained by force or fraud is not free.
What must be shown for negligence? | A duty, its breach and harm | Only bad intention | A written contract | A police complaint | All three parts are needed.`);
