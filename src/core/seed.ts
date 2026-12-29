/** Training material: example wordings per topic. {n} number, {w} word, {p} person, {c} place; "|" starts options.
 *  "+" lines are key terms (English and Hindi) that the trainer mixes into extra samples. */
export const SEED: Record<string, string> = {
percentage: `If {p}'s salary is {n}% more than {p}'s salary, by how much percent is {p}'s salary less | {n}%/{n}%/{n}%/{n}%
In an election between two candidates one got {n}% of the valid votes and won by {n} votes. Find the total number of votes
What is {n}% of {n} | {n}/{n}/{n}/{n}
The population of a town increases by {n}% every year. What was it 2 years ago
A student has to secure {n}% marks to pass. He gets {n} marks and fails by {n} marks. Maximum marks are
If the price of sugar rises by {n}%, by how much percent must a household reduce its consumption
A's income is {n}% lower than B's income, which is {n}% lower than C's. By how much percent is C's income greater than A's
+ percent percentage increase decrease population votes election salary income expenditure savings consumption marks pass प्रतिशत वृद्धि कमी जनसंख्या वेतन आय मत`,
'profit-loss': `A shopkeeper sells an article for Rs. {n} at a loss of {n}%. At what price should he sell it to gain {n}% | Rs. {n}/Rs. {n}/Rs. {n}/Rs. {n}
A trader marks his goods {n}% above the cost price and allows a discount of {n}%. Find his gain percent
By selling an item at {n}% discount on the marked price he earns a profit of {n}%
{p} sells 2 TV sets, one at a loss of {n}% and another at a profit of {n}%. Find the loss or gain percentage in the transaction
A dishonest dealer uses a weight of {n} g instead of 1 kg. What is his profit percent
Successive discounts of {n}% and {n}% are equal to a single discount of
A man bought oranges at the rate of {n} for a rupee and sold them. Find the cost price
+ profit loss gain cost price selling price marked price discount article shopkeeper trader merchant sells bought sold dealer लाभ हानि क्रय मूल्य विक्रय मूल्य छूट अंकित दुकानदार बेचता`,
interest: `A sum of money at simple interest amounts to Rs. {n} in {n} years. Find the sum | Rs. {n}/Rs. {n}/Rs. {n}/Rs. {n}
What is the difference between compound interest and simple interest on Rs. {n} for 2 years at {n}% per annum
A sum becomes {n} times in {n} years at compound interest compounded annually. In how many years will it become
Rs. {n} becomes Rs. {n} in 3 years at a certain rate of interest. If the rate of interest is increased by {n}% what amount will it become
{p} invested a sum at {n}% per annum for 2 years. Find the interest earned
A loan is to be repaid in two equal annual instalments at compound interest
+ simple interest compound interest principal rate per annum compounded annually half-yearly invested amount sum of money years loan instalment ब्याज साधारण चक्रवृद्धि मूलधन दर वार्षिक`,
ratio: `The ratio of the present ages of {p} and {p} is {n}:{n}. After {n} years the ratio will be {n}:{n}. Find the present age | {n} years/{n} years/{n} years/{n} years
In a mixture of {n} litres the ratio of milk and water is {n}:{n}. How much water must be added
Three solutions contain alcohol in the proportions {n}% and {n}%. They are mixed in the ratio
{p} and {p} started a business investing Rs. {n} and Rs. {n}. Find the share of profit
The sum of the ages of {n} children born at intervals of 2 years is {n}. What is the age of the youngest child
If A : B = {n} : {n} and B : C = {n} : {n} then A : B : C is
Rs. {n} is divided among A, B and C in the ratio {n}:{n}:{n}. Find the share of B
The age of the father is {n} times that of his son. {n} years ago he was
The ratio of red to green balls in a bag is {n}:{n}. How many red balls are there if green balls are {n}
+ ratio proportion mixture milk water alloy alcohol litres ages present age father son years ago partnership share divided among coins अनुपात मिश्रण दूध पानी आयु पिता पुत्र साझेदारी`,
average: `The average weight of {n} students is {n} kg. If the teacher is included the average increases by {n} kg
The average of {n} numbers is {n}. If one number is excluded the average becomes {n}. The excluded number is
A batsman scores {n} runs in his {n}th innings and increases his average by {n}
A library has an average of {n} visitors on Sundays and {n} on other days. The average number of visitors per day in a month of 30 days is
The average age of a family of {n} members is {n} years
The average temperature of Monday, Tuesday and Wednesday was {n} degrees
+ average mean of numbers average age average weight average marks innings runs visitors per day included excluded replaced औसत भार संख्याओं का औसत`,
'time-work': `A and B can do a piece of work in {n} days, B and C in {n} days. In how many days will A alone finish it | {n} days/{n} days/{n} days/{n} days
{n} men can complete a work in {n} days. In how many days will {n} men complete the same work
Two pipes can fill a tank in {n} hours and {n} hours. A third pipe empties it. How long to fill the tank
{p} is {n} times as efficient as {p} and completes the work in {n} days less
A cistern has a leak which empties it in {n} hours
A, B and C work together but A leaves after {n} days. In how many days was the total work completed
A contractor employed {n} workers to complete a road in {n} days
+ piece of work days alone together finish complete men women workers efficient efficiency pipe tank cistern fill empty leak tap hours wages काम दिन पाइप टंकी मजदूर कार्य पूरा`,
speed: `A train {n} m long crosses a platform {n} m long in {n} seconds. Find the speed of the train | {n} km/h/{n} km/h/{n} km/h/{n} km/h
A man can row {n} km/h in still water. If the stream flows at {n} km/h how long will he take to go downstream
{p} covers a distance at {n} km/h and returns at {n} km/h. The average speed is
Two trains start from stations X and Y {n} km apart and move towards each other. When will they meet
Walking at {n} of his usual speed a man is {n} minutes late
Two bikes ride in opposite directions around a circular track from the same point. They will first meet after
In a race of {n} m, A beats B by {n} m
{p} travelled {n} km in {n} hours, partly by bus and partly by car at {n} km/hr. Find the distance travelled by bus
+ speed distance time train boat stream upstream downstream still water km/h km/hr metres platform crosses towards each other race walking cycle rows covers चाल दूरी रेलगाड़ी नाव धारा समय किमी`,
'number-system': `Find the least number which when divided by {n}, {n} and {n} leaves remainder {n} | {n}/{n}/{n}/{n}
The HCF and LCM of two numbers are {n} and {n}. If one number is {n} find the other
What is the smallest number that must be added to {n} so that it is divisible by {n}
What is the unit digit of {n}^{n}
Four bells toll at intervals of {n}, {n} and {n} seconds. When will they toll together
A number when divided by {n} leaves a remainder {n}
The sum of two consecutive even numbers is {n}
How many prime numbers are there between {n} and {n}
A two digit number is such that the sum of its digits is {n}. If the digits are reversed
Trees are planted at equal distances in a yard {n} metre long. What is the distance between two consecutive trees
+ HCF LCM divisible remainder prime number unit digit factors multiple smallest number greatest number least number bells toll consecutive integers digits reversed संख्या विभाज्य शेषफल अभाज्य लघुत्तम महत्तम`,
simplification: `Simplify: {n} + {n} × {n} - {n} ÷ {n} | {n}/{n}/{n}/{n}
The value of ({n} + {n}) ÷ {n} - {n} + {n} × {n} is
What should come in place of the question mark (?) in the following equation: {n} × {n} + ? = {n}
What approximate value should come in place of the question mark
The value of √{n} + √{n} is
Which of the following fractions is the largest | {n}/{n}, {n}/{n}, {n}/{n}, {n}/{n}
If √{n} = {n} then find the value of √0.00{n}
The cube root of {n} is
If 2^x = {n} then x is
+ simplify value of square root cube root decimal fraction largest fraction smallest fraction solve exponent powers surds indices सरल मान ज्ञात वर्गमूल घनमूल भिन्न`,
algebra: `If x + 1/x = {n} then find the value of x³ + 1/x³ | {n}/{n}/{n}/{n}
The roots of the equation x² - {n}x + {n} = 0 are
If a + b = {n} and ab = {n} then a² + b² is
The sum of two numbers is {n} and their difference is {n}. Find the numbers
The {n}th term of an arithmetic progression is {n}. Find the first term and common difference
The cost of {n} pens and {n} pencils is Rs. {n}. Find the cost of one pen
Two equations I. x² + {n}x + {n} = 0 II. y² - {n}y = 0 are given | x > y/x < y/x ≥ y/no relation
The sum of two numbers is equal to thrice their difference. Find the other number
If the quadratic equation has equal roots then k =
+ equation quadratic roots polynomial variable x y linear equations arithmetic progression geometric progression sum of two numbers value of x if a + b factor समीकरण मूल बहुपद`,
geometry: `The radius of a circle is {n} cm. Find its circumference | {n} cm/{n} cm/{n} cm/{n} cm
The volume of a cylinder is {n} cm³ and its height is {n} cm. The radius is
The perimeter of a rectangle is {n} m and its breadth is {n} m. Find the area
In triangle ABC, angle A = {n}° and angle B = {n}°. Then angle C is
A cone and a hemisphere have the same base. Find the curved surface area
The diagonal of a square is {n} cm. Its area is
Find the cost of carpeting a room {n} m long and {n} m broad
A path of width {n} m runs around a rectangular park. Find the area of the path
A regular hexagon has the same perimeter as a square. Find the area of the hexagon
Two chords AB and CD of a circle intersect at P. The tangent
+ area perimeter volume surface area triangle circle radius diameter rectangle square cube cylinder cone sphere hexagon angle chord tangent parallel lines diagonal polygon cm² cm³ breadth length height क्षेत्रफल परिमाप आयतन त्रिभुज वृत्त त्रिज्या आयत वर्ग बेलन शंकु कोण`,
trigonometry: `If sin θ = {n}/{n} then the value of tan θ is
The angle of elevation of the top of a tower from a point {n} m away is {n}°. Find the height of the tower | {n} m/{n} m/{n} m/{n} m
The value of sin² {n}° + cos² {n}° is
If sec θ + tan θ = {n} then find sec θ - tan θ
The angles of depression of two ships from the top of a lighthouse are {n}° and {n}°
Find the value of tan {n}° cot {n}°
+ sin cos tan cot sec cosec theta θ angle of elevation angle of depression tower height shadow identity त्रिकोणमिति उन्नयन कोण अवनमन मीनार ऊंचाई`,
probability: `A bag contains {n} red, {n} black and {n} blue balls. A ball is drawn at random. Find the probability that it is red
Two dice are thrown simultaneously. What is the probability that the sum is {n}
In how many ways can the letters of the word {w} be arranged
A card is drawn from a pack of {n} cards. The probability that it is a king is
Two balls are drawn one after another without replacement
How many committees of {n} can be formed from {n} men and {n} women
Three coins are tossed. What is the probability of getting at least two heads
+ probability random bag balls drawn dice thrown coin tossed cards permutation combination ways arranged committee selected at random प्रायिकता गेंद थैले पासा सिक्का यादृच्छया क्रमचय संचय`,
data: `The median of the data {n}, {n}, {n}, {n}, {n} is
The following table shows the number of students in different schools. What is the ratio of
Study the pie chart carefully and answer the question. What is the expenditure on
The bar graph shows the production of a company over the years. In which year was the production highest
The mode of the data {n}, {n}, {n}, {n} is
The standard deviation of a set of observations is
Study the following table and answer the questions given below. What is the average sales of all shops
What is the difference between the total number of units sold by company A in {n} and company B
+ table bar graph pie chart line graph histogram median mode mean standard deviation variance frequency distribution data production sales year-wise तालिका दंड आरेख पाई चार्ट माध्यिका बहुलक`,
calculus: `If f(x) = x² + {n}x then f'(x) at x = {n} is
The value of the integral ∫ x sin x dx is
lim x→0 (sin {n}x)/x equals
The function f(x) = x³ - {n}x is increasing in the interval
The area bounded by the curve y = x² and the line y = {n} is
The order and degree of the differential equation dy/dx + y = 0 are
+ derivative integral limit continuous differentiable function maxima minima differential equation dx dy area under the curve tends to monotonic inverse function domain range logarithm अवकलन समाकलन सीमा फलन`,
vectors: `If A is a 3×3 matrix with determinant {n} then |2A| is
The angle between the vectors i + j and j + k is
The distance between the points ({n},{n}) and ({n},{n}) is
The equation of the line passing through ({n},{n}) with slope {n} is
The centre of the circle x² + y² - {n}x = 0 is
The eccentricity of the ellipse is
Let the vectors a, b and c be coplanar. Then the scalar triple product
If z = {n} + {n}i is a complex number then its modulus is
+ vector matrix determinant adjoint inverse matrix slope line plane coordinates parabola ellipse hyperbola eccentricity focus complex number modulus argument set relation binomial expansion coefficient आव्यूह सारणिक सदिश`,
analogy: `Select the option that is related to the third word in the same way as the second word is related to the first word. {w} : {w} :: {w} : ? | {w}/{w}/{w}/{w}
Doctor : Hospital :: Teacher : ? | School/Field/Court/Shop
The following questions consist of two words that have a certain relationship to each other followed by four pairs. Select the pair which has the same relationship. {w} : {w} | {w} : {w}/{w} : {w}/{w} : {w}/{w} : {w}
In the following questions the words given bear a certain relationship. {w}: {w} | {w}: {w}/{w}: {w}/{w}: {w}/{w}: {w}
{n} : {n} :: {n} : ? | {n}/{n}/{n}/{n}
Select the related word, letters or number from the given alternatives. BDF : CEG :: MOQ : ?
Find out the alternative which will replace the question mark. Horse : Stable :: Dog : ?
Select the option that best completes the analogy. {w} : {w} :: ____ : {w}
In the following triads, each group of letters is related to the subsequent one following a certain logic
Select the set in which the numbers are related in the same way as are the numbers of the following set ({n}, {n}, {n})
+ related analogy same way relationship pair :: third word second term first term bear a certain relationship सम्बन्धित उसी प्रकार संबंध`,
'odd-one': `Find the odd one out | {w}/{w}/{w}/{w}
Three of the following four words are alike in a certain way and one is different. Pick the odd one out | {w}/{w}/{w}/{w}
Four letter-clusters have been given, out of which three are alike in some manner and one is different. Select the odd | PQXZ/CQBN/BDFH/PRMN
Select the number which is different from the rest | {n}/{n}/{n}/{n}
Find the odd number, letters or number pair from the given alternatives | {n}-{n}/{n}-{n}/{n}-{n}/{n}-{n}
In the following question four words have been given out of which three are alike in some manner and the fourth is different. Choose the odd one | {w}/{w}/{w}/{w}
Choose the odd pair of words | {w} - {w}/{w} - {w}/{w} - {w}/{w} - {w}
Select the one which is different from the other three responses | {w} : {w}/{w} : {w}/{w} : {w}/{w} : {w}
Which one does not belong to the group
Select the jumbled word which is different from the other three alternatives
+ odd one out different from the rest alike in some manner does not belong group fourth is different विषम भिन्न असंगत`,
series: `What should come next in the series {n}, {n}, {n}, {n}, ? | {n}/{n}/{n}/{n}
Select the number that can replace the question mark (?) in the following series. {n}, {n}, {n}, {n}, ?, {n}
Look at the series {n}, {n}, {n}, {n} ..... what number should come next
Find the missing term: AZ, BY, CX, ? | DW/EV/FU/GT
Which letter cluster will replace the question mark in the given series
Find the wrong number in the series {n}, {n}, {n}, {n}, {n}
Study the given pattern carefully and select the number that can replace the question mark (?) in it. {n} {n} {n} {n} {n} ?
Which number will complete the pattern in the question figure
Select the combination of letters that when sequentially placed in the blanks of the given series will complete the series. a_b_c_a
{n}, {n}, {n}, {n}, {n}, {n} | {n}/{n}/{n}/{n}
+ series next number missing number complete the series sequence pattern replace question mark letter series श्रृंखला अगला संख्या लुप्त`,
coding: `In a certain code language, {w} is written as {w}. How will {w} be written in that language
If MIND is coded as KGLB then how is DIAGRAM coded | BGYEPYK/BGYPYEK/GLPEYKG/LKBGYP
In a code language, 'these birds eat' is coded as '{n}'. What is the code for 'birds'
If in a code {w} becomes YPESC, then what will {w} be in that code
If A = {n} and B = {n} then what is the code of {w}
In a certain code language, 'sky is blue' is written as 'ka la ma'
If red is called blue, blue is called green, what is the colour of the sky
+ code language coded as written as decoded code word how will be written कूट भाषा लिखा जाता`,
blood: `Pointing to a photograph, {p} said, "She is the daughter of my grandfather's only son." How is she related to {p} | Sister/Mother/Aunt/Cousin
A is the brother of B, B is the sister of C. How is A related to C
If P + Q means P is the father of Q and P - Q means P is the wife of Q, how is M related to N
Introducing a man, a woman said, "His mother is the only daughter of my mother"
In a family of six members, X is the son of Y and grandson of Z. Who is the mother of
+ brother sister mother father son daughter uncle aunt nephew grandson related photograph husband wife maternal paternal how is related family भाई बहन माता पिता पुत्र पुत्री संबंध चाचा`,
direction: `{p} starts from his house and walks {n} km towards north, then turns left and walks {n} km. How far and in which direction is he from the starting point | {n} km, south/{n} km, north/{n} km, east/{n} km, west
A man is facing south. He turns {n} degrees clockwise and then {n} degrees anticlockwise. Which direction is he facing now
{p} walks {n} m east, turns right and walks {n} m. In which direction is he from the starting point
If south-east becomes north, then what will west become
One evening before sunset two friends were talking face to face. If the shadow was to the left
+ north south east west turns left turns right walks direction starting point facing clockwise shadow sunset distance from house उत्तर दक्षिण पूर्व पश्चिम दिशा मुड़ बाएं दाएं चलता`,
syllogism: `Statements: All cats are dogs. Some dogs are birds. Conclusions: I. Some cats are birds. II. No cat is a bird | Only I follows/Only II follows/Both follow/Neither follows
Two statements are given followed by conclusions. You have to take the statements to be true even if they seem at variance with commonly known facts
Which of the following diagrams indicates the best relation between {w}, {w} and {w}
Select the Venn diagram that best illustrates the relationship between the following classes. {w}, {w}, {w}
Each of these questions contains three elements. These elements may or may not have some inter linkage. Each group may fit into one of the diagrams
In the following figure the rectangle represents players, the circle represents students and the triangle represents
Which figure best represents the relationship among {w}, {w} and {w}
+ statements conclusions follow all some no are venn diagram relationship among classes represents circle triangle rectangle logically follows best relation कथन निष्कर्ष सभी कुछ कोई अनुसरण वेन आरेख`,
arrangement: `Seven people {p}, {p}, {p} and {p} are sitting in a straight row facing north. Who is sitting at the extreme left end
Eight friends are sitting around a circular table facing the centre. {p} sits second to the left of {p}. Who sits opposite
In a row of students {p} is {n}th from the left and {p} is {n}th from the right. How many students are there in the row
{p} is taller than {p} but shorter than {p}. Who is the tallest
Six lectures are scheduled from Monday to Saturday. Which subject is on Thursday
In a class of {n} students {p}'s rank is {n}th from the top. What is his rank from the bottom
Each of them likes a different colour and lives on a different floor of a building numbered 1 to 7
In {p}'s opinion his weight is greater than {n} kg but less than {n} kg. His brother does not agree
+ sitting row circular table facing left right immediate neighbour between floor building rank from top tallest shortest seating arrangement scheduled persons opposite बैठे पंक्ति बाएं दाएं स्थान वृत्ताकार मेज`,
critical: `Statement: The government should ban smoking. Arguments: I. Yes, it is harmful. II. No | Only I is strong/Only II is strong/Both are strong/Neither is strong
Statement followed by two assumptions. Which assumption is implicit in the statement
Statement: Many people have fallen ill. Courses of action: I. II. Decide which course of action logically follows
Which of the following, if true, weakens the argument
A statement is given followed by inferences. Which inference can be drawn
Read the assertion (A) and reason (R) and choose the correct answer | Both A and R are true and R is the correct explanation of A/A is true but R is false
The following situations involve a cluster of ideas. Choose the most logical inference
+ statement argument strong weak assumption implicit course of action inference cause effect assertion reason weakens strengthens conclusion तर्क पूर्वधारणा कथन कार्यवाही`,
'math-ops': `If '×' means '+', '÷' means '-', '+' means '×' then find the value of {n} × {n} ÷ {n} + {n}
Which two signs should be interchanged to make the following equation correct? {n} + {n} × {n} - {n} ÷ {n} = {n} | + and ÷/+ and ×/- and ÷/+ and -
Select the correct combination of mathematical signs to sequentially replace the * signs and balance the equation
What is the angle between the hands of a clock at {n}:{n}
If {n} January was a Monday, what day of the week was {n} March
How many times do the hands of a clock coincide in a day
If A stands for +, B stands for -, C stands for × and D stands for ÷ then
In a certain code language, A # B means A is greater than B, A $ B means A is less than B. Conclusions
+ interchanged signs equation correct mathematical operations stands for means symbol clock hands angle day of the week calendar leap year घड़ी कैलेंडर चिह्न समीकरण`,
figures: `Select the figure which will come next in the series of problem figures | A/B/C/D
Select the correct mirror image of the given figure when the mirror is placed on line MN | A/B/C/D
A piece of paper is folded and punched as shown. How will it appear when unfolded | a/b/c/d
In each problem, out of the four figures marked (a) (b) (c) (d) three are similar in a certain manner. Choose the figure which is different from the rest | A/B/C/D
Figure X is hidden or embedded in one of the option figures. Find the figure | A/B/C/D
There are two sets of figures namely the Problem figures and the Answer figures | A/B/C/D
Two positions of the same dice are shown. Which number is on the face opposite to {n}
From the given options select the option in which the dot can be placed in the same way as shown in the figure | A/B/C/D
How many triangles are there in the given figure | {n}/{n}/{n}/{n}
Which of the given options will complete the given figure pattern | a/b/c/d
A part of the figure is missing. Select the figure that completes it | A/B/C/D
Which answer figure is the rotated form of the given figure | A/B/C/D
A B C D E | A/B/C/D
+ figure mirror image water image paper folded embedded hidden dice cube rotated problem figures answer figures pattern complete the figure shape dots non-verbal आकृति दर्पण प्रतिबिंब घन पासा छिपी`,
synonyms: `Select the most appropriate synonym of the given word. {w} | {w}/{w}/{w}/{w}
Choose the word which is nearest in meaning to the given word. {w} | {w}/{w}/{w}/{w}
In each of the following choose the word most similar in meaning to the word given. {w} | {w}/{w}/{w}/{w}
Out of the four alternatives choose the one which best expresses the meaning of the given word. {w} | {w}/{w}/{w}/{w}
Select the word that is closest in meaning (SYNONYM) to the word given below. {w} | {w}/{w}/{w}/{w}
Select the appropriate synonym for the underlined word. The {w} man was very {w} | {w}/{w}/{w}/{w}
+ synonym similar meaning nearest in meaning closest same meaning best expresses the meaning पर्यायवाची समानार्थी`,
antonyms: `Select the most appropriate antonym of the given word. {w} | {w}/{w}/{w}/{w}
Choose the word which is nearly opposite in meaning to the given word. {w} | {w}/{w}/{w}/{w}
Choose the word opposite in meaning to the given word. {w} | {w}/{w}/{w}/{w}
In each of the following choose the word most nearly opposite in meaning to the capitalised word. {w} | {w}/{w}/{w}/{w}
Select the word that is opposite in meaning (ANTONYM) to the underlined word | {w}/{w}/{w}/{w}
+ antonym opposite in meaning nearly opposite contrary reverse of the word विलोम विपरीतार्थक`,
idioms: `Select the most appropriate meaning of the given idiom. To bury the hatchet | To make peace/To dig the ground/To hide a weapon/To start a fight
Four alternatives are given for the idiom. Choose the alternative which best expresses the meaning. Break the ice | To start a conversation/To be cold/To cause trouble/To fail
Choose the word or words that best define the given phrases. To get into hot water | To be impatient/To suffer/To get into trouble/To be in a confused state
Select the most appropriate proverb to substitute the underlined group of words in the sentence
Explain the phrase 'a wild goose chase' | A useless search/To run fast/To hunt birds/To chase a thief
To be at the end of one's tether | To feel offended/To draw a moral/To have no resources left/To think deeply
The given idiom is followed by four meanings. Choose the one
A black sheep | A person who/Someone very/To be/An unworthy member
+ idiom phrase proverb meaning of the idiom to be to have someone at the end of figurative expression मुहावरा लोकोक्ति अर्थ`,
'one-word': `Select the option that can be used as a one-word substitute for the given group of words. One who does not believe in God | Atheist/Theist/Priest/Agnostic
Choose the option which best replaces the given group of words. A person who can speak many languages | Polyglot/Linguist/Orator/Scholar
Choose the word that best defines the given phrase. Prolonged inability to sleep | Amnesia/Insomnia/Nausea/Utopia
A phrase is given which can be substituted by one word. A government by the rich | {w}/{w}/{w}/{w}
Out of the four alternatives, choose the one which can be substituted for the given words. The act of killing one's brother | {w}/{w}/{w}/{w}
A place where bees are kept | Apiary/Aviary/Aquarium/Den
+ one word substitute substitution group of words one who a person who a place where the act of killing study of fear of best defines एक शब्द वाक्यांश`,
errors: `Find out which part of the sentence has an error. If there is no mistake the answer is No error. He have been (A) / working here (B) / for ten years (C) / No error (D) | A/B/C/D
Identify the segment in the sentence which contains the grammatical error | He go/to the market/every day/No error
Select the most appropriate option to improve the underlined segment. If no improvement is required select No improvement
Spot the incorrect sentence | She is/He was/They are/I has
Read the sentence to find out whether there is any grammatical error in it. The error, if any, will be in one part of the sentence. (a)/ (b)/ (c)/ No error (d) | a/b/c/d
A phrase has been underlined. You are required to replace it with the most appropriate option
The teacher along with (a) / his students are (b) / going to the museum (c) / No error (d) | A/B/C/D
Which of the sentences is grammatically correct
+ error part of the sentence no error grammatical mistake improve underlined segment no improvement correct sentence incorrect segment substitution (a)/ (b)/ (c)/ त्रुटि अशुद्ध वाक्य`,
'fill-blanks': `Fill in the blank with the most appropriate option. She has been living here _____ {n} | since/for/from/by
Select the most appropriate option to fill in blank number {n} | however/moreover/therefore/although
In the following passage some words have been deleted. Fill in the blanks with the help of the alternatives given | {w}/{w}/{w}/{w}
Select the most appropriate word from the options against each number. | could/would/might/shall
People were quite prepared that day ___ the demolition | at/of/for/to
Select the most appropriate option to fill in blank (Z) | {w}/{w}/{w}/{w}
The number of cases ______ significantly over time | have increased/has increased/increase/increasing
He was referring to the _____ of a low-carbohydrate diet | efficacy/elegy/entitlement/eulogy
Pick out the most effective word to make the sentence meaningful and complete
+ fill in the blank blanks appropriate word option ____ deleted cloze passage preposition article रिक्त स्थान पूर्ति`,
comprehension: `Read the following passage carefully and answer the questions given below it. According to the author
According to the passage, which of the following statements is correct | It is/They are/He was/None
What is the main idea of the passage
What does the writer suggest | We should/They must/It is/Nobody can
Which of the following is the most suitable title for the passage
From the tone and style of the passage it appears that the writer is
Why does the passage argue that
We can infer all of the following from the passage EXCEPT that
What does the word "{w}" in the passage mean
The author is concerned because he feels that
With reference to the passage, the central theme is
+ passage author writer paragraph according to the passage tone main idea title infer theme read the following passage गद्यांश लेखक अनुच्छेद शीर्षक`,
jumble: `Rearrange the following parts to form a meaningful sentence. P. of the village Q. the old man R. was respected S. by all | PQRS/QPRS/SRQP/QRSP
Given below are four jumbled sentences. Select the option that gives their correct order | ABCD/BADC/CDAB/DACB
A sentence has been broken into parts and the parts have been scrambled. Choose the correct order | I, II, III, IV/II, III, I, IV/IV, I, II, III/III, I, II, IV
The first sentence (S1) and the final sentence (S6) are given. The middle sentences have been removed and jumbled up | PQRS/QPSR/SQPR/QSPR
Parts of the sentence are given as P, Q, R and S. Find the most logical order | P – R – Q – S/Q – R – P – S/R – Q – P – S/S – P – Q – R
+ rearrange jumbled order correct sequence of sentences PQRS QPSR S1 S6 scrambled meaningful sentence logical order क्रम वाक्यों पुनर्व्यवस्थित`,
voice: `Select the option that expresses the given sentence in passive voice. {p} wrote a letter | A letter was written by/A letter is written by/A letter has been/A letter were
Select the option that expresses the given sentence in reported speech. He said, "I am ill." | He said that he was ill/He said he is/He told/He says
Change the sentence into active voice. The work was done by {p}
Select the correct indirect form of the given sentence. {p} said to me, "Where do you live?"
+ active voice passive voice indirect speech direct speech reported speech narration expresses the given sentence वाच्य`,
spelling: `Choose the correctly spelt word | Hindrance/Hinderance/Hindrence/Hinderence
Select the INCORRECTLY spelt word | {w}/{w}/{w}/{w}
Four words are given out of which one is misspelt. Find the misspelt word | Accommodation/Acommodation/Accomodation/Acomodation
Choose the correctly spelt word | Ascendancy/Ascendncy/Ascandency/Acsendancy
Select the correctly spelt word | Occurrence/Occurence/Ocurrence/Occurrance
+ spelt spelling misspelt correctly spelt incorrectly spelt wrongly spelled वर्तनी शुद्ध`,
history: `The First Battle of Panipat was fought between | Akbar and Hemu/Babur and Ibrahim Lodi/Akbar and Rana Sanga/Ahmad Shah and Marathas
In which year was the partition of Bengal annulled | {n}/{n}/{n}/{n}
Who founded the Maurya dynasty
Who was the Governor General of India during the revolt of 1857
The Quit India Movement was launched in the year
Which movement was started by Mahatma Gandhi in {n}
Who built the Jantar Mantar observatory
Who was the founder of the Satavahana dynasty
The Dandi March was associated with
Which Mughal emperor built the city of Fatehpur Sikri
Why did the Kalinga war prove to be a turning point in the life of Ashoka
The Indus Valley Civilisation site Lothal is located in
Who presided over the first session of the Indian National Congress
+ battle dynasty emperor king founded empire Mughal Ashoka Gandhi movement revolt Governor General Viceroy British Congress session Harappa Maratha Delhi Sultanate independence freedom fighter ancient medieval inscription revolution इतिहास युद्ध वंश सम्राट आंदोलन स्वतंत्रता मुगल`,
geography: `Which river passes through the largest freshwater lake in India | Satluj/Jhelum/Ganga/Yamuna
The boundary line between India and China is known as | McMahon Line/Radcliffe Line/Durand Line/Line of Control
Which soil is most suitable for cotton cultivation | Red soil/Black soil/Loamy soil/Laterite soil
Which is the highest peak in India
In which state is the {c} coalfield located
Which country is known as the Land of the Rising Sun
Where does the river Alaknanda meet the Bhagirathi
The Tropic of Cancer does not pass through which state
Zaid crops are typically sown after the harvest of
Which layer of the atmosphere contains the ozone layer
Which strait separates India and Sri Lanka
The youngest mountain range in the world is
+ river mountain range peak soil climate monsoon winds latitude longitude plateau ocean strait country capital state located largest smallest continent desert crops dam lake island earthquake volcano atmosphere boundary नदी पर्वत मिट्टी राज्य जलवायु झील महासागर देश राजधानी`,
polity: `Fundamental Rights are enshrined in which Part of the Constitution | Part I/Part III/Part IV/Part V
Who appoints the Chief Justice of India
Which article of the Indian Constitution deals with the abolition of untouchability
The anti-defection law is contained in which schedule | Seventh Schedule/Eighth Schedule/Ninth Schedule/Tenth Schedule
Who was the chairman of the Drafting Committee of the Constitution
What is the minimum age to become a member of the Rajya Sabha
As per Article {n}, it is the duty of the Prime Minister to
The {n}th Amendment of the Constitution relates to
Which Prime Minister of India imposed President's Rule
A money bill can be introduced only in
Which constitutional body was established under Article {n}
+ constitution article amendment parliament Lok Sabha Rajya Sabha President Prime Minister Governor Supreme Court High Court judge fundamental rights directive principles schedule bill election commission panchayat attorney general vote citizenship संविधान अनुच्छेद संसद राष्ट्रपति मौलिक अधिकार संशोधन न्यायालय`,
economy: `The Reserve Bank of India was nationalised in the year
What is meant by repo rate
Which organisation publishes the World Economic Outlook report
When was the Planning Commission established
GST was implemented in India from
The Emergency Credit Line Guarantee Scheme was approved to support MSMEs. What guarantee coverage is provided
Where is the headquarters of the Asian Development Bank
The Union Budget allocated how much for
What does the term fiscal deficit mean
Which bank launched the
Which of the following is a direct tax
+ RBI bank repo rate inflation GDP budget tax GST fiscal deficit five year plan planning commission NITI Aayog economy market SEBI share currency exports imports MSME monetary policy finance loan scheme subsidy World Bank IMF अर्थव्यवस्था बैंक बजट कर मुद्रास्फीति योजना`,
science: `The hardest substance on the Earth is | Iron/Silver/Diamond/Lead
Which vitamin is produced by the human body in sunlight
What unit of measurement is used to measure distance between heavenly bodies
Deficiency of iodine causes which disease
Which gas is used in fire extinguishers
Which of the following represents absolute zero temperature
A ball bounces when it falls to the ground. This is in line with which law
Sir CV Raman won the Nobel Prize for work on scattering of light
What is the chemical name of baking soda
The instrument used to measure atmospheric pressure is
Which blood group is called the universal donor
The SI unit of electric current is
Night blindness is caused by lack of
+ vitamin disease gas metal acid temperature unit instrument used to measure human body blood cell light force energy chemical formula element planet bacteria virus invention scientist law of motion विटामिन रोग गैस धातु अम्ल तापमान मात्रक रक्त`,
environment: `Kaziranga National Park is famous for | One-horned rhinos/Tigers/Elephants/Lions
The Kyoto Protocol is related to
Which gas is mainly responsible for global warming
In which year was the Green Good Deeds initiative launched by the Ministry of Environment, Forest and Climate Change
Which of the following is a biosphere reserve
World Environment Day is celebrated on
Ramsar Convention is related to the conservation of wetlands
The Montreal Protocol aims to protect
Project Tiger was launched in
+ environment ecology national park wildlife sanctuary biosphere reserve climate change global warming greenhouse pollution biodiversity endangered species wetlands Ramsar forest conservation carbon emission protocol tiger पर्यावरण वन्यजीव राष्ट्रीय उद्यान प्रदूषण जैव विविधता`,
culture: `Kathakali is a dance form of which state | Kerala/Tamil Nadu/Odisha/Manipur
Karagam dance is related to which state
The Sun Temple at Konark is located in
Satyameva Jayate is borrowed from which Upanishad
The language of the discourses of Gautama Buddha was | Bhojpuri/Magadhi/Pali/Sanskrit
Pandit Ravi Shankar is associated with which musical instrument
Bihu festival is celebrated in
The Ajanta caves contain paintings of
Madhubani painting belongs to
The national emblem is an adaptation of the Sarnath lion capital
In which language was the edition of the Constitution in the Ol Chiki script published
+ dance festival temple painting music instrument classical folk religion Buddhism Jainism Upanishad Veda language script architecture monument caves stupa national emblem Kathak Bharatanatyam heritage UNESCO नृत्य त्योहार मंदिर चित्रकला संगीत भाषा धर्म`,
sports: `{p} is related to which sport | Boxing/Long Jump/Running/Weight lifting
How many players are there in a basketball team | {n}/{n}/{n}/{n}
Which country won the ICC Cricket World Cup in {n}
The Ranji Trophy is associated with
The first modern Olympic Games were held at
Where will the next Asian Games be held
What is the sin bin in ice hockey
Who won the gold medal in javelin throw
{p} won the bronze medal at the Asian Games in which event
Match the following trophies with the respective sports
Who holds the world record in 100 metres race
+ cricket hockey football tennis badminton Olympic Asian Games Commonwealth medal gold bronze trophy cup World Cup player team tournament wickets runs champion Wimbledon chess wrestler athlete खेल क्रिकेट पदक ओलंपिक विश्व कप टीम`,
awards: `Who was awarded the first Bharat Ratna | {p}/{p}/{p}/{p}
Who is the author of the book "{w} {w}" | {p}/{p}/{p}/{p}
The book "{w} of {w}" was written by
The Jnanpith Award is given for
The Borlaug Award is given for outstanding contribution in the field of
Who among the following won the Nobel Peace Prize in {n}
The highest civilian award of India is
Who is known as the father of the Indian space programme
Who was the first Indian woman to climb Mount Everest
To whom did the President confer the Jnanpith Award
Who has been awarded the Dadasaheb Phalke Award
+ award prize Nobel Bharat Ratna Padma book author written by novel autobiography first woman first person father of known as Jnanpith Sahitya Akademi Booker winner conferred पुरस्कार पुस्तक लेखक प्रथम महिला भारत रत्न`,
defence: `ASTRA missile is which type of missile | Surface to air/Air to surface/Air to air/Surface to surface
The name of the indigenously built Light Combat Aircraft is | Tejas/Chakra/Vajra/Trishul
Which military exercise is conducted between India and the United States | JIMEX/Yudh Abhyas/INDRA/SLINEX
Which aircraft carrier was also known as the Grand Old Lady | INS Vijay/INS Vikrant/INS Viraat/INS Param
Mangalyaan, the Mars Orbiter Mission was launched in
Who was the first Commander in Chief of the Indian Air Force
The highest gallantry award given in peace time is | Ashok Chakra/Param Vir Chakra/Kirti Chakra/Vir Chakra
Air Force Commanders' Conference was held at
Which organisation has the slogan
What is the name of the lunar landing site of the Chandrayaan lander
{p} was commissioned into which regiment of the Indian army
Which rocket launched the satellite
The headquarters of the Western Air Command is at
Which aircraft was used by the IAF in Operation Ganga
+ missile aircraft fighter Indian Air Force IAF army navy INS submarine warship regiment exercise operation gallantry Param Vir Chakra DRDO ISRO satellite rocket launch vehicle PSLV Chandrayaan space mission Air Marshal General Admiral squadron helicopter Rafale Tejas BrahMos commando border security force वायु सेना मिसाइल थल सेना नौसेना उपग्रह इसरो युद्धाभ्यास`,
current: `Who has been appointed as the new chairman of | {p}/{p}/{p}/{p}
Which country hosted the G20 summit in {n}
Which state government recently launched the scheme
Lieutenant Commander {p} has been appointed as Aide-de-Camp to the President
Who is the current Chief Minister of
Which two states secured the top two ranks at the National Water Awards in {n}
Recently which country became the member of
As per the latest report, India's rank in the index is
Which nation is not a member of SAARC, SAPTA or BRICS | China/Maldives/Bangladesh/Nepal
What is Amnesty International and what is its primary focus
The theme of International Women's Day {n} was
India agreed to the UN offer to remain a member of the advisory board of | UNCCT/UNICEF/UNEP/UNCTAD
Which visa free agreement was signed between
How many Vice Presidents are elected at each session of the UN General Assembly
+ recently appointed launched summit hosted scheme index rank report agreement signed inaugurated chairman CEO UN United Nations UNESCO WHO SAARC BRICS ASEAN G20 member organisation headquarters theme day {n} {n} हाल ही में नियुक्त योजना सम्मेलन सूचकांक`,
computer: `Which of the following is an input device | Keyboard/Monitor/Printer/Speaker
What is the full form of RAM
The shortcut key to copy the selected text is | Ctrl+C/Ctrl+V/Ctrl+X/Ctrl+Z
Which protocol is used to send email
1 kilobyte is equal to how many bytes
In MS Excel which function is used to add
Which of the following is an operating system
What is the binary equivalent of the decimal number {n}
Which SQL command is used to
What is the time complexity of binary search
+ computer software hardware RAM ROM CPU operating system MS Word Excel PowerPoint internet browser email protocol binary byte keyboard shortcut Ctrl virus database network URL HTTP algorithm program memory data structure कंप्यूटर की-बोर्ड सॉफ्टवेयर`,
mechanics: `A body of mass {n} kg is moving with a velocity of {n} m/s. Its kinetic energy is | {n} J/{n} J/{n} J/{n} J
A projectile is thrown at an angle of {n}° with the horizontal. The maximum height is
A block of mass m slides down an inclined plane with coefficient of friction μ. The acceleration is
The moment of inertia of a disc about its axis is
The escape velocity from the surface of the earth is
A particle moves in a circle of radius r with constant angular velocity
A spring of force constant k is stretched. The work done is
Two bodies collide elastically. The velocity after collision
The dimensional formula of
+ mass velocity acceleration force momentum kinetic energy potential energy friction projectile torque moment of inertia gravitation spring collision inclined plane work done angular Young's modulus viscosity surface tension fluid m/s N द्रव्यमान वेग त्वरण बल संवेग गतिज ऊर्जा`,
heat: `An ideal gas undergoes an isothermal expansion. The work done is
The efficiency of a Carnot engine working between {n} K and {n} K is
Heat required to convert {n} g of ice at 0°C into water is
In an adiabatic process the change in internal energy
The rms speed of gas molecules at temperature T is
Two rods of different thermal conductivity are joined end to end
+ ideal gas isothermal adiabatic Carnot engine temperature heat thermal conductivity entropy internal energy specific heat latent heat kinetic theory degrees of freedom expansion radiation Stefan ऊष्मा तापमान आदर्श गैस`,
electricity: `Two resistors of {n} Ω and {n} Ω are connected in parallel. The equivalent resistance is | {n} Ω/{n} Ω/{n} Ω/{n} Ω
The electric field due to a point charge q at a distance r is
A capacitor of capacitance {n} μF is charged to {n} V. The energy stored is
A straight conductor carrying current I is placed in a magnetic field B
In an LCR series circuit the resonance frequency is
The magnetic flux through a coil changes. The induced emf is
A galvanometer is converted into an ammeter by
+ resistance resistor ohm Ω current voltage charge electric field capacitor capacitance magnetic field flux coil induced emf inductance circuit battery potential difference galvanometer transformer ac dc LCR विद्युत धारा प्रतिरोध आवेश चुंबकीय`,
optics: `A convex lens of focal length {n} cm forms an image. The object distance is
In Young's double slit experiment the fringe width is
The de Broglie wavelength of an electron accelerated through {n} V is
The work function of a metal is {n} eV. The threshold wavelength is
The half life of a radioactive substance is {n} days
The frequency of the fundamental note of an open organ pipe is
In a p-n junction diode in forward bias
The refractive index of glass is
The energy of the electron in the n = {n} orbit of hydrogen atom
+ lens mirror focal length refractive index interference diffraction wavelength photon photoelectric work function radioactive half life nucleus semiconductor diode transistor logic gate wave frequency sound string pipe Bohr hydrogen spectrum प्रकाश लेंस तरंगदैर्ध्य अपवर्तनांक`,
'chem-physical': `The pH of a {n} M solution of HCl is
How many moles are present in {n} g of
The rate constant of a first order reaction is {n} s⁻¹. Its half life is
For the equilibrium N2 + 3H2 ⇌ 2NH3 the value of Kc
The osmotic pressure of a solution containing {n} g of solute is
The standard electrode potential of the cell is
The enthalpy of formation of
The number of radial nodes in 3p orbital is
+ mole molarity molality pH equilibrium constant rate constant order of reaction enthalpy entropy Gibbs electrode potential cell EMF electrolysis osmotic pressure boiling point elevation quantum number orbital solution buffer solubility product Kc Kp मोल विलयन साम्य`,
'chem-organic': `The major product of the reaction of propene with HBr in presence of peroxide is
Which of the following compounds undergoes SN1 reaction fastest
The IUPAC name of the compound CH3-CH(OH)-CH3 is
Identify the product X in the given reaction sequence
Which reagent is used to distinguish between aldehydes and ketones
Aniline on reaction with bromine water gives
Which one gives the iodoform test
+ alkane alkene alkyne benzene alcohol phenol aldehyde ketone carboxylic acid amine IUPAC name major product reagent SN1 SN2 nucleophilic electrophilic Grignard isomer aromatic polymer CH3 C6H5 carbocation glucose amino acid ester`,
'chem-inorganic': `The hybridisation of the central atom in SF6 is
Which of the following has the highest ionisation enthalpy
The oxidation state of Mn in KMnO4 is
The magnetic moment of [Fe(CN)6]3- is
The correct order of atomic radius is
Which of the following is a lanthanoid
The IUPAC name of the complex [Co(NH3)6]Cl3 is
The shape of XeF4 molecule is
+ hybridisation ionisation enthalpy electronegativity oxidation state periodic table coordination compound ligand complex crystal field d-block lanthanoid bond angle bond order dipole moment atomic radius group element ore metallurgy noble gas halogen`,
'bio-cell': `The powerhouse of the cell is | Mitochondria/Nucleus/Ribosome/Golgi body
During which phase of the cell cycle does DNA replication take place
Which cell organelle contains hydrolytic enzymes
Crossing over takes place during which stage of meiosis
The fluid mosaic model describes
Enzymes are chemically
+ cell mitochondria nucleus ribosome Golgi lysosome membrane mitosis meiosis chromosome enzyme protein DNA replication prophase metaphase cell cycle biomolecule lipid organelle कोशिका माइटोकॉन्ड्रिया केन्द्रक`,
'bio-human': `The functional unit of the kidney is | Nephron/Neuron/Alveoli/Villi
Which hormone is secreted by the pancreas
The number of chambers in the human heart is
Which part of the brain controls balance
Oxygen is transported in blood by haemoglobin
Which hormone triggers ovulation
The site of fertilisation in the human female is
+ kidney nephron heart blood haemoglobin hormone insulin pancreas liver digestion lungs respiration neuron brain spinal cord muscle bone ovary testis fertilisation menstrual cycle immunity antibody वृक्क हृदय रक्त हार्मोन मस्तिष्क`,
'bio-plant': `The site of the light reaction of photosynthesis is | Grana/Stroma/Cytoplasm/Nucleus
Double fertilisation is a characteristic of
Which plant hormone promotes cell elongation
Stomata are found in the epidermis of leaves
The tissue responsible for transport of water in plants is | Xylem/Phloem/Cortex/Pith
In C4 plants the first stable product is
+ photosynthesis chloroplast stomata xylem phloem transpiration auxin gibberellin leaf root stem flower pollen ovule seed fruit endosperm double fertilisation C4 plants Calvin cycle vascular bundle angiosperm पौधे प्रकाश संश्लेषण पत्ती`,
'bio-genetics': `The phenotypic ratio of a dihybrid cross is | 9:3:3:1/3:1/1:2:1/1:1
Which of the following is a sex-linked disorder
The process of formation of mRNA from DNA is called
Who proposed the theory of natural selection
In the lac operon the inducer is
Which enzyme is used to cut DNA at specific sites in genetic engineering
+ gene allele genotype phenotype Mendel cross dominant recessive inheritance mutation transcription translation codon mRNA tRNA operon evolution Darwin natural selection Hardy-Weinberg PCR plasmid restriction enzyme cloning transgenic haemophilia आनुवंशिकता जीन विकास`,
'bio-diversity': `Which of the following belongs to phylum Arthropoda
Viruses, bacteria and fungi are classified under
Bryophytes are called the amphibians of the plant kingdom because
Match the animal with its phylum
Which of the following is a prokaryote
The food chain in a pond ecosystem starts with
+ phylum class order kingdom taxonomy species bacteria fungi algae bryophyte pteridophyte gymnosperm arthropoda mollusca chordata mammal reptile amphibian ecosystem food chain trophic level producer consumer population symbiosis classification जगत संघ वर्गीकरण`,
pedagogy: `According to Piaget, a child in the concrete operational stage can
A teacher notices that a child has difficulty in reading. The child may be suffering from | Dyslexia/Dyscalculia/Dysgraphia/Autism
Which of the following is a characteristic of continuous and comprehensive evaluation
Vygotsky's zone of proximal development refers to
Inclusive education means
In a mathematics classroom the teacher should
A child centred classroom is one in which
Kohlberg's theory is related to
+ child learner teacher classroom Piaget Vygotsky Kohlberg development learning motivation intelligence assessment evaluation inclusive education curriculum NCF dyslexia constructivist scaffolding teaching method pupils gifted बाल विकास शिक्षक अधिगम कक्षा शिक्षण मूल्यांकन`,
research: `Which of the following is a non-probability sampling method
A hypothesis is
The main objective of teaching at higher education level is
Which of the following is a primary source of data in research
Effective classroom communication requires
The research that aims to solve an immediate problem is called action research
Which of the following is the correct sequence of research steps
SWAYAM is a platform for
+ research hypothesis sampling variable qualitative quantitative ethics thesis plagiarism action research descriptive experimental teaching aptitude higher education UGC communication ICT MOOC university survey questionnaire validity शोध परिकल्पना उच्च शिक्षा`,
'legal-reasoning': `Principle: A person is liable for negligence if he fails to take reasonable care. Facts: {p} left the gate open. Decide
Which of the following would amount to a valid contract
Based on the passage, would {p} be liable under the principle of strict liability
{p} enters the land of {p} without permission. Has he committed trespass
Applying the law stated in the passage, the court would hold that
+ principle facts liable liability contract tort negligence trespass offence plaintiff defendant damages consideration agreement void court held legal rights injury compensation act of God defamation penal criminal विधि सिद्धांत उत्तरदायी`,
};
export const FILL = {
  p: 'Ravi Priya Amit Sunita Rahul Neha Mohan Anita Vikram Pooja Arjun Kavita Suresh Meena Rohit Sachin PV Sindhu Kiran Desai RK Narayan APJ Abdul Kalam Jawaharlal Nehru Indira Gandhi Bhagat Singh Sarojini Naidu Mary Kom'.split(' '),
  c: 'Jharkhand Bihar Gujarat Delhi Mumbai Kerala Assam Punjab Lucknow Pune Odisha Karnataka'.split(' '),
  w: 'Triumphant Benevolent Congenial Vandalize Malevolent Clemency Abundant Meagre Deceit Sincerity Dishonesty Hostile Victorious Fortunate Nimble Stiff Obscure Lucid Frugal Lavish Candid Reticent Diligent Lazy Pacify Provoke Tranquil Noisy Ascend Descend Hope Despair Army Soldiers School Pupils Carpenter Wood Doctor Patient Ocean Water Book Author Tiger Cow Lion Dog Horse Eagle Rose Lotus Iron Copper Table Chair Player Student Teacher Mother Nurse Refrigerator Blaze Glint Shimmer Tumble Crumble Topple Rage Anger Ecstasy Pleasure Refractory Manageable Derogatory Praising Advocate Critic Proponent Withdraw Purgatory Reward Cajole Celestial Adjourn Convene Podium Guardian Notable Trivial Ethical Ignorant Pleasant Ambiguous Vague Clear Bright Dull Rapid Slow Generous Selfish Humble Arrogant Freedom Destiny River Mountain'.split(' '),
};
