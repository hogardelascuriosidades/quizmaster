CAT = 'sports'
Q = ('¿En qué deporte se usa este campo?', 'En quin esport es fa servir aquest camp?', 'Which sport is played on this court or pitch?')
TEN = ('Tenis', 'Tennis', 'Tennis'); BAS = ('Baloncesto', 'Bàsquet', 'Basketball'); FUT = ('Fútbol', 'Futbol', 'Football (soccer)')
VOL = ('Voleibol', 'Voleibol', 'Volleyball'); BAL = ('Balonmano', 'Handbol', 'Handball'); BAD = ('Bádminton', 'Bàdminton', 'Badminton')
PAD = ('Pádel', 'Pàdel', 'Padel'); HOC = ('Hockey', 'Hoquei', 'Hockey'); FSA = ('Fútbol sala', 'Futbol sala', 'Futsal'); RUG = ('Rugby', 'Rugbi', 'Rugby')
def f(diff, img, names, es, ca, en):
    return (diff, f'assets/q/sports/{img}.svg') + tuple((Q[i], [n[i] for n in names], ex) for i, ex in enumerate((es, ca, en)))
ITEMS = [
 f('easy', 'court-tennis', [TEN, BAD, VOL, PAD], 'Una pista de tenis tiene pasillos laterales para dobles y cuadros de saque a cada lado de la red.',
   'Una pista de tennis té passadissos laterals per a dobles i quadres de servei a cada costat de la xarxa.',
   'A tennis court has doubles alleys along the sides and service boxes on each side of the net.'),
 f('easy', 'court-basket', [BAS, BAL, FSA, VOL], 'Se reconoce por la línea de triple, la zona y las canastas en cada extremo.',
   'Es reconeix per la línia de triple, la zona i les cistelles a cada extrem.',
   'You can tell by the three-point line, the key and the baskets at each end.'),
 f('easy', 'pitch-soccer', [FUT, RUG, HOC, BAL], 'El campo de fútbol tiene círculo central, áreas grandes y pequeñas y la media luna del área.',
   'El camp de futbol té cercle central, àrees grans i petites i la mitja lluna de l\'àrea.',
   'A football pitch has a centre circle, penalty and goal areas and the arc at the edge of the box.'),
 f('medium', 'court-volley', [VOL, TEN, BAD, PAD], 'La pista de voleibol mide 18 × 9 m y tiene una línea de ataque a 3 m de la red en cada campo.',
   'La pista de voleibol fa 18 × 9 m i té una línia d\'atac a 3 m de la xarxa a cada camp.',
   'A volleyball court is 18 × 9 m with an attack line 3 m from the net on each side.'),
 f('medium', 'court-handball', [BAL, FSA, BAS, HOC], 'En balonmano, la línea continua marca el área de 6 metros y la discontinua, la línea de golpe franco de 9 metros.',
   'A l\'handbol, la línia contínua marca l\'àrea de 6 metres i la discontínua, la línia de cop franc de 9 metres.',
   'In handball the solid line marks the 6-metre goal area and the dashed one the 9-metre free-throw line.'),
]
