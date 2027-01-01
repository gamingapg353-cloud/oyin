# «Lochin Sport» — lochin.py ning yo'l uchun varianti: past osma, katta disk, kapotda havo olgich, poyga yo'llari, yopiq bort, to'rtta mo'ri.
#   blender -b --factory-startup -P blender/chiqarish.py -- lochin_sport 1 static/avto/sport.bin
import os
SPORT = True
PAPKA = globals().get('PAPKA') or os.path.dirname(os.path.abspath(__file__))
exec(compile(open(os.path.join(PAPKA, 'lochin.py'), encoding='utf-8').read(), 'lochin.py', 'exec'), globals())
