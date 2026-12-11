CAT = 'music'
NQ = ('¿Cómo se llama esta figura musical?', 'Com s\'anomena aquesta figura musical?', 'What is this note value called?')
RED = ('Redonda', 'Rodona', 'Whole note (semibreve)'); BLA = ('Blanca', 'Blanca', 'Half note (minim)')
NEG = ('Negra', 'Negra', 'Quarter note (crotchet)'); COR = ('Corchea', 'Corxera', 'Eighth note (quaver)'); SEM = ('Semicorchea', 'Semicorxera', 'Sixteenth note (semiquaver)')
def nt(diff, img, names, es, ca, en):
    return (diff, f'assets/q/music/note-{img}.svg') + tuple((NQ[i], [n[i] for n in names], ex) for i, ex in enumerate((es, ca, en)))
KQ = ('¿Qué nota es la tecla coloreada?', 'Quina nota és la tecla pintada?', 'Which note is the coloured key?')
DO = ('Do', 'Do', 'C'); RE = ('Re', 'Re', 'D'); MI = ('Mi', 'Mi', 'E'); FA = ('Fa', 'Fa', 'F'); SOL = ('Sol', 'Sol', 'G'); LA = ('La', 'La', 'A'); SI = ('Si', 'Si', 'B')
def kb(diff, img, names, es, ca, en):
    return (diff, f'assets/q/music/keys-{img}.svg') + tuple((KQ[i], [n[i] for n in names], ex) for i, ex in enumerate((es, ca, en)))
ITEMS = [
 nt('easy', 'whole', [RED, BLA, NEG, COR], 'La redonda es una nota hueca sin plica. Vale cuatro tiempos en un compás de 4/4.',
    'La rodona és una nota buida sense plica. Val quatre temps en un compàs de 4/4.',
    'The whole note is a hollow note head with no stem. It lasts four beats in 4/4 time.'),
 nt('easy', 'half', [BLA, RED, NEG, COR], 'La blanca es hueca y tiene plica. Vale dos tiempos, la mitad que una redonda.',
    'La blanca és buida i té plica. Val dos temps, la meitat que una rodona.',
    'The half note is hollow with a stem. It lasts two beats, half a whole note.'),
 nt('easy', 'quarter', [NEG, BLA, COR, SEM], 'La negra es rellena y con plica. Vale un tiempo en un compás de 4/4.',
    'La negra és plena i amb plica. Val un temps en un compàs de 4/4.',
    'The quarter note is filled in with a stem. It lasts one beat in 4/4 time.'),
 nt('medium', 'eighth', [COR, NEG, SEM, BLA], 'La corchea es como una negra con un corchete en la plica. Vale medio tiempo.',
    'La corxera és com una negra amb un ganxo a la plica. Val mig temps.',
    'The eighth note is like a quarter note with a flag on its stem. It lasts half a beat.'),
 kb('medium', 'do', [DO, RE, SI, FA], 'El Do es la tecla blanca justo a la izquierda del grupo de dos teclas negras.',
    'El Do és la tecla blanca just a l\'esquerra del grup de dues tecles negres.',
    'C is the white key just to the left of each group of two black keys.'),
 kb('medium', 'fa', [FA, MI, SOL, DO], 'El Fa es la tecla blanca justo a la izquierda del grupo de tres teclas negras.',
    'El Fa és la tecla blanca just a l\'esquerra del grup de tres tecles negres.',
    'F is the white key just to the left of each group of three black keys.'),
 kb('hard', 'la', [LA, SOL, SI, MI], 'Contando desde el Do: Do, Re, Mi, Fa, Sol, La. El La es el sexto, entre la segunda y la tercera tecla negra del grupo de tres.',
    'Comptant des del Do: Do, Re, Mi, Fa, Sol, La. El La és el sisè, entre la segona i la tercera tecla negra del grup de tres.',
    'Counting from C: C, D, E, F, G, A. A sits between the second and third black keys of the group of three.'),
]
