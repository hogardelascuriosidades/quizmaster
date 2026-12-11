CAT = 'math'
def L(n): return f'assets/q/logic/{n}.svg'
CL = ('¿Qué hora marca el reloj?', 'Quina hora marca el rellotge?', 'What time does the clock show?')
def same(q, ans, es, ca, en): return tuple((q[i], ans, ex) for i, ex in enumerate((es, ca, en)))
ITEMS = [
 ('easy', L('clock-0245')) + same(CL, ['2:45', '9:15', '3:45', '9:10'],
   'El minutero apunta al 9 (45 minutos) y la aguja corta está casi en el 3: faltan 15 minutos para las tres.',
   "L'agulla dels minuts apunta al 9 (45 minuts) i la curta és gairebé al 3: falten 15 minuts per a les tres.",
   'The minute hand points at 9 (45 minutes) and the hour hand is almost at 3: it is a quarter to three.'),
 ('medium', L('clock-0720')) + same(CL, ['7:20', '4:35', '8:20', '4:07'],
   'El minutero apunta al 4 (20 minutos) y la aguja de las horas ha pasado un poco el 7.',
   "L'agulla dels minuts apunta al 4 (20 minuts) i la de les hores ha passat una mica el 7.",
   'The minute hand points at 4 (20 minutes) and the hour hand is just past 7.'),
 ('medium', L('clock-0605')) + same(CL, ['6:05', '1:30', '12:30', '6:01'],
   'El minutero apunta al 1, que son 5 minutos, y la aguja corta está justo pasado el 6.',
   "L'agulla dels minuts apunta a l'1, que són 5 minuts, i la curta és just passat el 6.",
   'The minute hand points at 1, which means 5 minutes, and the hour hand is just past 6.'),
 ('medium', L('dice-product')) + same(('Si multiplicas los puntos de los tres dados, ¿qué resultado obtienes?', 'Si multipliques els punts dels tres daus, quin resultat obtens?', 'If you multiply the dots on the three dice, what do you get?'),
   ['40', '11', '20', '45'], 'Los dados muestran 4, 2 y 5: 4 × 2 × 5 = 40.', 'Els daus mostren 4, 2 i 5: 4 × 2 × 5 = 40.', 'The dice show 4, 2 and 5: 4 × 2 × 5 = 40.'),
 ('medium', L('seq-fib')) + same(('¿Qué número sigue en la serie?', 'Quin nombre segueix a la sèrie?', 'Which number comes next in the sequence?'),
   ['13', '11', '12', '16'], 'Cada número es la suma de los dos anteriores (sucesión de Fibonacci): 5 + 8 = 13.',
   'Cada nombre és la suma dels dos anteriors (successió de Fibonacci): 5 + 8 = 13.',
   'Each number is the sum of the two before it (the Fibonacci sequence): 5 + 8 = 13.'),
 ('easy', L('seq-squares')) + same(('¿Qué número sigue en la serie?', 'Quin nombre segueix a la sèrie?', 'Which number comes next in the sequence?'),
   ['36', '30', '35', '49'], 'Son los cuadrados de 1, 2, 3, 4 y 5. El siguiente es 6 × 6 = 36.',
   'Són els quadrats d\'1, 2, 3, 4 i 5. El següent és 6 × 6 = 36.',
   'They are the squares of 1, 2, 3, 4 and 5. Next comes 6 × 6 = 36.'),
 ('easy', L('fraction-pie-56')) + same(('¿Qué fracción del círculo está coloreada?', 'Quina fracció del cercle està pintada?', 'What fraction of the circle is shaded?'),
   ['5/6', '1/6', '5/8', '4/5'], 'El círculo tiene 6 partes iguales y 5 están coloreadas: 5/6.',
   'El cercle té 6 parts iguals i 5 estan pintades: 5/6.', 'The circle has 6 equal parts and 5 are shaded: 5/6.'),
]
