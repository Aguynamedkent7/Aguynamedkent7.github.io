"""Helmet sculpted as one signed-distance field, in centimetres. x lateral, y up, z forward."""
import numpy as np, sys, json
from scipy.interpolate import PchipInterpolator, CubicSpline
from skimage.measure import marching_cubes
f32=np.float32
def prof(pts):
    p=np.array(pts,float); el=np.degrees(np.arctan2(p[:,1],p[:,0])); r=np.hypot(p[:,0],p[:,1]); o=np.argsort(el); el,r=el[o],r[o]
    g=np.linspace(-90,90,721); v=PchipInterpolator(el,r)(g)
    k=np.exp(-.5*(np.arange(-24,25)/9.)**2); k/=k.sum(); return g,np.convolve(np.pad(v,24,mode='reflect'),k,'valid').astype(f32)
G,RF=prof([(0,13.7),(4.5,13.25),(9.2,11.2),(12.6,7.9),(14.5,3.6),(15.7,-.8),(17.1,-4.6),(17.75,-7.6),(16.9,-10.6),(13.6,-13.4),(6,-15.4),(0,-15.8)])
_,RB=prof([(0,13.7),(5.5,13.2),(11,10.7),(14.9,6.5),(16.7,1.4),(16.2,-3),(14.1,-7),(12.6,-10),(11.8,-12.6),(7,-15),(0,-15.8)])
_,RS=prof([(0,13.7),(4.4,12.9),(8.6,10.2),(11.5,5.6),(12.35,.6),(12.15,-3.6),(11.4,-7.6),(10.4,-11),(7.4,-14.3),(0,-15.8)])
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def rbox(x,y,hx,hy,r):
    qx=np.abs(x)-hx+r; qy=np.abs(y)-hy+r; return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
def base(x,y,z):
    h=np.hypot(x,z)+1e-6; r=np.sqrt(h*h+y*y)+1e-6; el=np.degrees(np.arctan2(y,h)); i=(el+90)*4
    j=np.clip(i.astype(np.int32),0,719); t=(i-j).astype(f32); L=lambda T:T[j]*(1-t)+T[j+1]*t
    s=np.abs(x)/h; c=np.sqrt(np.maximum(1-s*s,1e-9)); s=np.maximum(s,1e-5); n=2.12; fr=np.where(z>0,L(RF),L(RB))
    R=((s/L(RS))**n+(c/fr)**n)**(-1/n); return (r-R)*.965
def fields(x,y,z):
    """returns dict of signed distances: paint shell, visor, trim, liner; and depth below the outer skin"""
    d=base(x,y,z); ax=np.abs(x); ph=np.degrees(np.arctan2(ax,z)); pb=180-ph; s=ph*.232
    # --- relief worked into the skin ---
    crease=-1.2+ (ph-95)*.062                            # aero line rising from the jaw to the tail
    u=y-crease; w=ss(82,112,ph)*(1-ss(158,176,ph))
    lift=.42*w*np.where(u<0,np.exp(-(u/3.2)**2),np.exp(-(u/.42)**2))
    jaw=-9.1+ph*.018; u2=y-jaw; lift+=.3*ss(18,44,ph)*(1-ss(96,126,ph))*np.where(u2>0,np.exp(-(u2/1.9)**2),np.exp(-(u2/.35)**2))
    lift+=.34*np.exp(-(ax/1.5)**4)*ss(2,6,y)*(1-ss(6,10,z))                      # spine
    lift+=.5*np.exp(-((ax/5.2)**4))*np.exp(-((y+7.7)/2.6)**4)*ss(9,13,z)          # muzzle around the chin intake
    skin=d-lift
    # --- openings ---
    port=rbox(s,y-(.75-.0016*s*s*2),17.6,4.45+0*s,3.1)                               # eye opening
    vh=5.95-2.5*ss(8,24,s); vc=.75+.3*ss(8,24,s); vis=np.maximum(rbox(s,(y-vc)*5.95/vh,24.0,5.95,4.2)*(vh/5.95)**.5,-99) # visor outline, tapering to the hinge
    shell=skin.copy(); 
    # tail wing: grows out of the shell, thins to a trailing edge
    H=2.5*np.clip(1-(pb/66)**2,0,1)**.62; yt=8.1-2.7*(pb/66)**2+.16*np.clip(skin,0,3)**1.25
    tp=np.clip(1-(pb/66)**2,0,1); H=H-1.1*(1-tp)**3; th=np.clip((1.9-.62*np.clip(skin,0,3))*(.12+.88*tp),.2,2.)
    wing=smax(smax(skin-H,(y-yt)*.93,.16),(yt-th-y)*.93,.16); wing=np.maximum(wing,(pb-70)*.2); shell=smin(shell,wing,.85)
    # crown scoops
    cx=3.75+.045*(8-z); q=ax-cx; prof_=ss(8.6,6.4,z)*ss(-5.5,3.5,z); wd=1.5*(.55+.45*ss(-6,4,z))
    pod=smax(skin-1.12*prof_, (np.abs(q)-wd)*.9,.75); pod=np.maximum(pod,np.maximum(z-8.2,-6-z)*.9); pod=np.maximum(pod,-(y-2)); shell=smin(shell,pod,.7)
    mouth=np.maximum(rbox(q,skin-.42,1.02,.34,.3),np.maximum(z-10,3.2-z)); mouth=np.maximum(mouth,-(y-2)); shell=smax(shell,-mouth,.1)
    # brow slots
    br=rbox(ax-3.0,y-(7.55-.045*ax),1.5,.24,.23); br=np.maximum(np.maximum(br,-(z-3)),-(skin+1.0)); shell=smax(shell,-br,.12)
    # chin intake: wide mouth with two blades left in it, slanted gills outside
    ty=y+7.75; cw=3.9-.34*ty; ch=np.maximum(rbox(ax*3.9/cw,ty,3.9,1.42,.75),np.maximum(-(z-8),-(skin+1.7)))
    blade=np.minimum(np.abs(ty-.48-.16*(skin+.5)),np.abs(ty+.5-.16*(skin+.5)))-.13; blade=np.maximum(blade,skin+.42)
    ch=smax(ch,-blade,.1); shell=smax(shell,-ch,.28)
    gx=ax-7.35; gy=y+7.35-.12*gx
    for off in (-1.05,0,1.05):
        g=rbox(gx+off*.95+gy*.55,gy,.3,1.18-.12*abs(off),.29); g=np.maximum(np.maximum(g,-(z-4)),-(skin+.75)); shell=smax(shell,-g,.2)
    # exhausts tucked under the wing
    ex=rbox((pb-21)*.27-(y-4.2)*.3,y-4.15,2.1,.62,.55); ex=np.maximum(np.maximum(ex,z),-(skin+.95)); shell=smax(shell,-ex,.3)
    ex2=rbox(ax+(y+6.6)*.0,y+7.1,2.6,.5,.45); ex2=np.maximum(np.maximum(ex2,z),-(skin+.7)); shell=smax(shell,-ex2,.28)
    # recess for the visor so it sits flush, then the hinge pod in the recess
    shell=smax(shell,-np.maximum(vis-.13,-(d+.3)),.07)
    hx=(s-21.6); hy=y-1.0+.05*hx; tear=np.sqrt((hx/ (2.0+.55*np.sign(hx)*1))**2+(hy/1.62)**2)-1
    hinge=smax(d-.36+.05*hx*0,tear*1.5,.32); slot=np.maximum(rbox(hx*.8+hy*.6,-hx*.6+hy*.8,.95,.17,.16),-(d-.12)); hinge=smax(hinge,-slot,.07)
    ring=np.maximum(np.abs(tear*1.5+.42)-.05,-(d-.24)); hinge=smax(hinge,-ring,.05)
    # hollow, trim the hem, cut the eye opening
    hem=-11.2-.012*(z+16)*(16-z)*.9+ .9*ss(-6,-14,z)                                     # y of the bottom edge
    cut=(hem-y)*.97
    shell=smax(shell,-(d+1.0),.1); shell=smax(shell,cut,.18); shell=smax(shell,-port,.22)
    # visor lens and its frame lip
    lens=smax(np.abs(d+.03)-.13,vis,.1); lens=np.maximum(lens,-(tear*1.5-.09)); tab=smax(np.abs(d-.12)-.2,rbox(x-5.4,y+4.75,1.3,.34,.3),.12); lens=smin(lens,np.where(z>0,tab,9),.15)
    # rubber: hem gasket and eye gasket
    gask=smax(np.abs(d+.47)-.62,np.abs(cut-.02)-.42,.3)
    seal=smax(np.abs(d+.72)-.42,np.abs(port+.02)-.42,.25)
    trim=np.minimum(gask,seal)
    # padding: crown liner plus fuller cheek pads with a seam between them
    pad=2.3+1.75*ss(-1,-4.5,y)*(1-ss(92,112,ph))*ss(24,44,ph)+.25*np.sin(ph*.21)*np.sin(y*.9)*.5
    lin=smax(d+1.0,-(d+pad),.5); lin=smax(lin,cut+.35,.6); lin=smax(lin,-(port-.1),.6); lin=smax(lin,-(np.abs(ph-100)*.2-.12),.2)
    return dict(paint=smin(shell,hinge,.04),visor=lens,trim=trim,liner=lin),skin,d,np.minimum(hinge,np.where((mouth<.05)&(skin<.72),-1.,9.))
def grid_mesh(key,h):
    xs=np.arange(-14.2,14.2+h,h,dtype=f32); ys=np.arange(-16,16.2,h,dtype=f32); zs=np.arange(-21,20,h,dtype=f32)
    V=np.empty((len(xs),len(ys),len(zs)),f32)
    for i in range(0,len(xs),24):
        X,Y,Z=np.meshgrid(xs[i:i+24],ys,zs,indexing='ij'); V[i:i+24]=fields(X,Y,Z)[0][key]
    v,f,_,_=marching_cubes(V,0,spacing=(h,h,h),allow_degenerate=False,gradient_direction='descent'); v=v+np.array([xs[0],ys[0],zs[0]]); return v,f
def val(key,p):
    o=np.empty(len(p))
    for i in range(0,len(p),400000): q=p[i:i+400000]; o[i:i+400000]=fields(q[:,0],q[:,1],q[:,2])[0][key]
    return o
def grad(key,p,e=.02):
    g=np.stack([val(key,p+np.eye(3)[k]*e)-val(key,p-np.eye(3)[k]*e) for k in range(3)],1)/(2*e); return g
def allv(p):
    o=np.empty(len(p))
    for i in range(0,len(p),400000):
        q=p[i:i+400000]; F=fields(q[:,0],q[:,1],q[:,2])[0]; o[i:i+400000]=np.minimum(np.minimum(F['paint'],F['trim']),np.minimum(F['liner'],F['visor']))
    return o
if __name__=='__main__':
    h=float(sys.argv[1]) if len(sys.argv)>1 else .16
    for key in ['paint','visor','trim','liner']:
        hh=h if key in('paint',) else h*1.15 if key!='liner' else h*2
        v,f=grid_mesh(key,hh)
        for _ in range(2):
            g=grad(key,v); n2=np.maximum((g*g).sum(1),.05); st=(val(key,v)/n2)[:,None]*g; v=v-np.clip(st,-hh*.5,hh*.5)
        g=grad(key,v,.035 if key=='paint' else .05); n=g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-6)
        ao=np.ones(len(v))
        for t,w in((.25,.25),(.6,.25),(1.3,.25),(2.6,.25)): ao-=w*np.clip(1-allv(v+n*t)/t,0,1)
        skin=np.empty(len(v)); d0=np.empty(len(v)); hg=np.empty(len(v))
        for i in range(0,len(v),400000): q=v[i:i+400000]; _,a,b,c=fields(q[:,0],q[:,1],q[:,2]); skin[i:i+400000]=a; d0[i:i+400000]=b; hg[i:i+400000]=c
        rad=np.abs((n*(v/np.linalg.norm(v,axis=1,keepdims=True))).sum(1))
        if key=='paint': # 1 = bare satin black: vent interiors, the visor recess, the hinge, the inner wall
            dark=np.maximum(ss(-.16,-.3,skin),(hg<.03).astype(float))
        else: dark=np.zeros(len(v))
        for a,b,t in((v,'v',f32),(n,'n',f32),(f,'f',np.uint32),(np.stack([np.clip(ao,0,1),dark],1),'c',f32)): np.ascontiguousarray(a).astype(t).tofile(f'sc_{key}.{b}')
        np.savez(f'sc_{key}.npz',v=v.astype(f32),n=n.astype(f32),f=f.astype(np.uint32),c=np.stack([np.clip(ao,0,1),dark],1).astype(f32))
        print(key,len(v),len(f),v.min(0).round(1),v.max(0).round(1),flush=True)
