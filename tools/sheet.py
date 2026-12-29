import sys
from PIL import Image
o,w,*f=sys.argv[1:];w=int(w);im=[Image.open(x).convert('RGB') for x in f];n=2 if len(im)<=8 and im[0].width>im[0].height else 4
im=[i.resize((w,int(i.height*w/i.width))) for i in im];h=im[0].height;s=Image.new('RGB',(w*n,h*((len(im)+n-1)//n)))
for i,x in enumerate(im):s.paste(x,(i%n*w,i//n*h))
s.save(o)
