CAT = 'science'
EQ = ('¿Qué elemento químico es este?', 'Quin element químic és aquest?', 'Which chemical element is this?')
def el(diff, sym, names, es, ca, en):  # names: list of (es, ca, en), correct first
    return (diff, f'assets/q/science/el-{sym}.svg') + tuple((EQ[i], [n[i] for n in names], ex) for i, ex in enumerate((es, ca, en)))
HG = ('Mercurio', 'Mercuri', 'Mercury'); PB = ('Plomo', 'Plom', 'Lead'); SN = ('Estaño', 'Estany', 'Tin'); W = ('Wolframio', 'Tungstè', 'Tungsten')
CU = ('Cobre', 'Coure', 'Copper'); ZN = ('Zinc', 'Zinc', 'Zinc'); PT = ('Platino', 'Platí', 'Platinum'); HE = ('Helio', 'Heli', 'Helium')
AU = ('Oro', 'Or', 'Gold'); AG = ('Plata', 'Plata', 'Silver'); FE = ('Hierro', 'Ferro', 'Iron'); NI = ('Níquel', 'Níquel', 'Nickel')
H = ('Hidrógeno', 'Hidrogen', 'Hydrogen'); NE = ('Neón', 'Neó', 'Neon'); PO = ('Polonio', 'Poloni', 'Polonium'); SB = ('Antimonio', 'Antimoni', 'Antimony')
CO = ('Cobalto', 'Cobalt', 'Cobalt'); CA = ('Calcio', 'Calci', 'Calcium'); S = ('Azufre', 'Sofre', 'Sulfur'); HF = ('Hafnio', 'Hafni', 'Hafnium')
P = ('Fósforo', 'Fòsfor', 'Phosphorus'); PD = ('Paladio', 'Pal·ladi', 'Palladium'); PU = ('Plutonio', 'Plutoni', 'Plutonium'); AR = ('Argón', 'Argó', 'Argon')
PL = ('¿Qué planeta es este?', 'Quin planeta és aquest?', 'Which planet is this?')
SAT = ('Saturno', 'Saturn', 'Saturn'); JUP = ('Júpiter', 'Júpiter', 'Jupiter'); MAR = ('Marte', 'Mart', 'Mars'); URA = ('Urano', 'Urà', 'Uranus')
NEP = ('Neptuno', 'Neptú', 'Neptune'); VEN = ('Venus', 'Venus', 'Venus'); MER = ('Mercurio', 'Mercuri', 'Mercury')
def pl(diff, img, names, es, ca, en):
    return (diff, f'assets/q/science/planet-{img}.svg') + tuple((PL[i], [n[i] for n in names], ex) for i, ex in enumerate((es, ca, en)))
ITEMS = [
 el('medium', 'hg', [HG, PB, PT, HF], 'Hg viene del latín hydrargyrum, «plata líquida». El mercurio es el único metal líquido a temperatura ambiente.',
    'Hg ve del llatí hydrargyrum, «plata líquida». El mercuri és l\'únic metall líquid a temperatura ambient.',
    'Hg comes from the Latin hydrargyrum, "liquid silver". Mercury is the only metal that is liquid at room temperature.'),
 el('medium', 'pb', [PB, PO, P, PD], 'Pb viene del latín plumbum. De ahí vienen «plomero» y la palabra inglesa plumber, que significa fontanero.',
    'Pb ve del llatí plumbum. D\'aquí ve la paraula anglesa plumber, «lampista».',
    'Pb comes from the Latin plumbum, which also gave English the word "plumber".'),
 el('medium', 'sn', [SN, SB, S, NI], 'Sn viene del latín stannum. El estaño mezclado con cobre forma el bronce.',
    'Sn ve del llatí stannum. L\'estany barrejat amb coure forma el bronze.',
    'Sn comes from the Latin stannum. Tin mixed with copper makes bronze.'),
 el('hard', 'w', [W, AU, AG, PU], 'W viene de wolfram. El wolframio es el metal con el punto de fusión más alto, unos 3.422 °C; por eso se usaba en los filamentos de las bombillas.',
    'W ve de wolfram. El tungstè és el metall amb el punt de fusió més alt, uns 3.422 °C; per això s\'usava als filaments de les bombetes.',
    'W comes from wolfram. Tungsten has the highest melting point of any metal, about 3,422 °C, which is why it was used in light-bulb filaments.'),
 el('easy', 'cu', [CU, CO, CA, FE], 'Cu viene del latín cuprum, por la isla de Chipre, de donde los romanos sacaban el cobre.',
    'Cu ve del llatí cuprum, per l\'illa de Xipre, d\'on els romans treien el coure.',
    'Cu comes from the Latin cuprum, after Cyprus, where the Romans mined copper.'),
 el('easy', 'zn', [ZN, NI, SN, AR], 'El zinc se usa para galvanizar el hierro y protegerlo de la corrosión.',
    'El zinc s\'usa per galvanitzar el ferro i protegir-lo de la corrosió.',
    'Zinc is used to galvanise iron and protect it from rusting.'),
 el('medium', 'pt', [PT, PB, PU, PD], 'Pt es el platino, un metal precioso muy resistente a la corrosión que se usa en joyería y en catalizadores.',
    'Pt és el platí, un metall preciós molt resistent a la corrosió que s\'usa en joieria i en catalitzadors.',
    'Pt is platinum, a precious metal that resists corrosion and is used in jewellery and catalytic converters.'),
 el('easy', 'he', [HE, H, HF, NE], 'El helio, con número atómico 2, es el segundo elemento más abundante del universo y hace flotar los globos.',
    'L\'heli, amb nombre atòmic 2, és el segon element més abundant de l\'univers i fa surar els globus.',
    'Helium, atomic number 2, is the second most abundant element in the universe and makes balloons float.'),
 pl('easy', 'saturn', [SAT, URA, JUP, NEP], 'Saturno es famoso por sus anillos, formados por trozos de hielo y roca.',
    'Saturn és famós pels seus anells, formats per trossos de gel i roca.',
    'Saturn is famous for its rings, made of chunks of ice and rock.'),
 pl('easy', 'jupiter', [JUP, SAT, VEN, NEP], 'Júpiter, el planeta más grande, tiene bandas de nubes y la Gran Mancha Roja, una tormenta más grande que la Tierra.',
    'Júpiter, el planeta més gran, té bandes de núvols i la Gran Taca Vermella, una tempesta més gran que la Terra.',
    'Jupiter, the largest planet, has cloud bands and the Great Red Spot, a storm bigger than Earth.'),
 pl('easy', 'mars', [MAR, VEN, MER, JUP], 'Marte es rojo por el óxido de hierro de su superficie. Tiene casquetes polares de hielo.',
    'Mart és vermell per l\'òxid de ferro de la seva superfície. Té casquets polars de gel.',
    'Mars is red because of iron oxide on its surface. It has icy polar caps.'),
]
