# usage: pano2persp.py pano.jpg out.jpg yaw pitch fov W H   (yaw 0 = image centre, + right)
import sys,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
src,out=sys.argv[1],sys.argv[2];yaw,pitch,fov=map(float,sys.argv[3:6]);W,H=int(sys.argv[6]),int(sys.argv[7])
im=np.asarray(Image.open(src).convert('RGB'));ph,pw=im.shape[:2]
f=(W/2)/np.tan(np.radians(fov)/2)
x,y=np.meshgrid(np.arange(W)-W/2+.5,np.arange(H)-H/2+.5)
v=np.stack([x,-y,np.full_like(x,f)],-1);v/=np.linalg.norm(v,axis=-1,keepdims=True)
p=np.radians(pitch);Rx=np.array([[1,0,0],[0,np.cos(p),np.sin(p)],[0,-np.sin(p),np.cos(p)]])
t=np.radians(yaw);Ry=np.array([[np.cos(t),0,np.sin(t)],[0,1,0],[-np.sin(t),0,np.cos(t)]])
v=v@Rx.T@Ry.T
lon=np.arctan2(v[...,0],v[...,2]);lat=np.arcsin(np.clip(v[...,1],-1,1))
u=((lon/(2*np.pi))+.5)*pw;w=(.5-lat/np.pi)*ph
u0=np.floor(u).astype(int);w0=np.clip(np.floor(w).astype(int),0,ph-2);du=(u-u0)[...,None];dw=(w-w0)[...,None]
u0%=pw;u1=(u0+1)%pw
o=im[w0,u0]*(1-du)*(1-dw)+im[w0,u1]*du*(1-dw)+im[w0+1,u0]*(1-du)*dw+im[w0+1,u1]*du*dw
Image.fromarray(o.astype(np.uint8)).save(out,quality=82,optimize=True,progressive=True)
print(out)
