import sys
from PIL import Image
P=sys.argv[2:];o=Image.new('RGB',(680*3,435*((len(P)+2)//3)))
for i,p in enumerate(P):
    a=Image.open(f'tests/out/z_{p}.jpg');a.thumbnail((680,435));o.paste(a,(i%3*680,i//3*435))
o.save(sys.argv[1])
