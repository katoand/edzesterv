"""Titkosított dokumentumok készítése: python3 scripts/docs.py <kód> <ferj.pdf> <feleseg.pdf>
A kód és a PDF-ek NEM kerülnek a tárolóba, csak a titkosított public/doc-*.bin fájlok."""
import sys,os,io,json,re,struct,hashlib,subprocess,tempfile,glob
from PIL import Image, ImageChops
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
def crop(im):
    # a széles margó levágása, hogy telefonon olvashatóbb legyen
    box=ImageChops.difference(im,Image.new('RGB',im.size,'white')).getbbox() or (0,0,*im.size)
    return im.crop((max(0,box[0]-24),max(0,box[1]-24),min(im.width,box[2]+24),min(im.height,box[3]+24)))
code=re.sub(r'[^a-z0-9]','',sys.argv[1].lower()).encode()
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public')
for who,pdf in zip(('ferj','feleseg'),sys.argv[2:4]):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['pdftoppm','-r','150','-png',pdf,d+'/p'],check=True); parts=[]
        for p in sorted(glob.glob(d+'/p*.png')):
            b=io.BytesIO(); crop(Image.open(p).convert('RGB')).save(b,'WEBP',quality=72,method=6); parts.append(b.getvalue())
    parts.append(open(pdf,'rb').read()); head=json.dumps([len(p) for p in parts]).encode()
    salt,iv=os.urandom(16),os.urandom(12); key=hashlib.pbkdf2_hmac('sha256',code,salt,600000)
    data=salt+iv+AESGCM(key).encrypt(iv,struct.pack('>I',len(head))+head+b''.join(parts),None)
    open(f'{out}/doc-{who}.bin','wb').write(data); print(who,len(parts)-1,'oldal',len(data)//1024,'KB')
