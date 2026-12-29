import numpy as np,json,sys,os,subprocess,soundfile as sf,imageio_ffmpeg,glob
from kokoro_onnx import Kokoro
d='/tmp/k/'
if not os.path.exists(d+'v.npz'):
    with open(d+'v.npz','wb') as f: np.savez(f,**{os.path.basename(p)[:-4]:np.fromfile(p,dtype=np.float32).reshape(-1,1,256) for p in glob.glob(d+'*.bin')})
K=Kokoro(d+'model.onnx',d+'v.npz')
def wav(t,v,s=.8,lang='en-us'): a,r=K.create(t,voice=v,speed=s,lang=lang); return a,r
def mp3(path,a,r):
    sf.write('/tmp/k/t.wav',a,r); subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-loglevel','error','-i','/tmp/k/t.wav','-af','loudnorm=I=-17:TP=-1.5,aresample=24000','-ac','1','-b:a','56k',path],check=True)
