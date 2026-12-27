"""Build an exploded microserver. Run in Blender 4.3 with -b -P server.py -- OUTPUT [size] [samples] [layer].
Layer numbers run from 0 (storage) to 3 (lid). The default is a full reference render.
"""
import bpy, math, sys, os
from mathutils import Vector, Matrix
from math import pi, cos, sin
args = sys.argv[sys.argv.index('--')+1:]
out = os.path.abspath(args[0])
W = int(args[1]) if len(args)>1 else 800
samples = int(args[2]) if len(args)>2 else 10
target = args[3] if len(args)>3 else 'all'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = samples
scene.cycles.use_denoising = False
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.025
scene.cycles.max_bounces = 6
scene.cycles.transmission_bounces = 5
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 3
scene.cycles.sample_clamp_indirect = 4
scene.render.image_settings.file_format = 'PNG'
scene.render.film_transparent = True
scene.render.resolution_percentage = 100
scene.render.resolution_x = W
scene.render.resolution_y = round(W * (1.20 if target=='all' else .64))
scene.view_settings.view_transform = 'Khronos PBR Neutral'
scene.world = bpy.data.worlds.new("Studio")
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.258,.267,.29,1)

def mat(name,rgb,metal=0,rough=.45,light=0,clear=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color=(*rgb,1)
    m.use_nodes=True
    bs=m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Roughness'].default_value=rough
    if name in ['Screen print','Recess']:bs.inputs['Specular IOR Level'].default_value=.04
    if light:
        bs.inputs['Emission Color'].default_value=(*rgb,1)
        bs.inputs['Emission Strength'].default_value=light
    if clear:
        bs.inputs['Transmission Weight'].default_value=clear
        bs.inputs['IOR'].default_value=1.45
        bs.inputs['Coat Weight'].default_value=.4
    return m
ivory=mat('Vapor silver',(.795,.808,.831),.48,.39)
white=mat('Porcelain',(.669,.682,.705),.275,.54)
ti=mat('Titanium',(.47,.495,.53),.72,.32)
chrome=mat('Nickel',(.79,.8,.83),.91,.21)
steel=mat('Steel',(.2,.215,.23),.76,.3)
coal=mat('Carbon',(.046,.049,.054),.62,.34)
pcb=mat('Graphite',(.024,.027,.031),.24,.51)
deep=mat('Dark',(.009,.011,.013),.28,.36)
ink=mat('Screen print',(.006,.007,.008),.05,.56)
void=mat('Recess',(.0015,.002,.003),.03,.86)
amber=mat('Anodized orange',(1.0,.133,.002),.25,.246,.12)
shell=mat('Amber acrylic',(1,.114,.001),.06,.21,.3,.58)
glow=mat('Indicator',(1,.132,.001),.12,.26,2.1)
light=mat('Light',(1,.48,.065),.2,.3,3.)
gold=mat('Contacts',(.86,.48,.11),.88,.27)
black=mat('Rubber',(.016,.017,.019),.04,.65)

# Objects are created in local coordinates of the current module.
levels = [0,1.31,2.47,3.78]
level = None
modules=[[] for k in levels]
front = (pi/2,0,0)
side  = (pi/2,0,pi/2)
def add(name,data,pos,rotation=(0,0,0)):
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.location=Vector(pos)
    obj.rotation_euler=rotation
    if level is not None:
        modules[level].append(obj)
        obj.location.z+=levels[level]
    return obj

# Rounded extrusions with separate corner and edge radii.
forms={}
def slab(pos,size,m,r=.02,b=.005,rot=(0,0,0),n=6):
    x,y,z=size
    r=min(x*.49995,y*.49995,r)
    b=min(r*.96,z*.499,b)
    key=(size,m,r,b,n)
    if key not in forms:
        v=[]; faces=[]
        for h in [-z/2,z/2]:
            for k,(u,w) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
                for j in range(n+1):
                    a=pi/2*(k+j/n)
                    v.append((u*(x/2-r)+r*cos(a),w*(y/2-r)+r*sin(a),h))
        N=len(v)//2
        faces.extend([list(reversed(range(N))),list(range(N,2*N))])
        for i in range(N):
            j=(i+1)%N
            faces.append((i,j,j+N,i+N))
        mesh=bpy.data.meshes.new(m.name)
        mesh.from_pydata(v,[],faces)
        mesh.materials.append(m)
        for p in list(mesh.polygons)[2:]:
            p.use_smooth=True
        forms[key]=mesh
    obj=add(m.name,forms[key],pos,rot)
    if b>.0001:
        mod=obj.modifiers.new('Milled edge','BEVEL')
        mod.width=b; mod.segments=4; mod.angle_limit=.56; mod.harden_normals=True
        mod=obj.modifiers.new('Face normals','WEIGHTED_NORMAL')
        mod.keep_sharp=True
    return obj
def dot(pos,d,h,m,rot=(0,0,0),bevel=0):
    return slab(pos,(d,d,h),m,d/2,bevel,rot,5)
def port(x,z,w,h,m,depth=.01,y=-1.80,r=.015,b=.002):
    return slab((x,y,z),(w,h,depth),m,r,b,front)
def edge(y,z,w,h,m,depth=.01,x=2,r=.015,b=.002):
    return slab((x,y,z),(w,h,depth),m,r,b,side)
def screw(x,y,z,d=.092):
    dot((x,y,z), d*1.2,.008,steel)
    dot((x,y,z+.004),d,.009,chrome,bevel=.003)
    slab((x,y,z+.009),(d*.74,.011,.002),coal,.004,0,(0,0,.57))
    slab((x,y,z+.009),(d*.74,.011,.002),coal,.004,0,(0,0,2.14))
def corners(z,d=.095,offset=.22):
    for i in [-1,1]:
        for j in [-1,1]:screw(i*(2-offset),j*(1.8-offset),z,d)
def text(label,pos,size,m,rot=(0,0,0)):
    data=bpy.data.curves.new('Etching','FONT')
    data.body=label; data.size=size; data.align_x='CENTER'; data.align_y='CENTER'
    data.font=font;data.materials.append(m);data.resolution_u=5
    add(label,data,pos,rot)
fontfile='/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
font=bpy.data.fonts.load(fontfile) if os.path.isfile(fontfile) else bpy.data.fonts[0]

def mark(x,y,z,s,m):
    # The three sidelong blades of the portfolio's mark.
    v=[]; f=[]
    for i in range(3):
        a=i*.33-.63
        v.extend([(x+s*(a+u),y+s*w,z) for u,w in [(0,-.43),(.236,-.43),(.61,.43),(.374,.43)]])
        f.append([i*4+j for j in range(4)])
    mesh=bpy.data.meshes.new('Mark')
    mesh.from_pydata(v,[],f);mesh.materials.append(m)
    add('Mark',mesh,(0,0,0))

def board(z):
    slab((0,0,z),(3.74,3.35,.051),pcb,.152,.01)
    for i in [-1,1]:
        for j in [-1,1]:
            x,y=i*1.696,j*1.49
            dot((x,y,z+.057),.156,.078,steel,bevel=.01)
            dot((x,y,z+.097),.098,.01,gold)
            dot((x,y,z+.104),.064,.008,ink)
        for j in range(5):
            y=(j-2)*.548
            slab((i*1.52,y,z+.057),(.42,.45,.078),coal,.027,.009)
            slab((i*1.52,y,z+.108),(.396,.415,.033),deep,.019,.007)
            for k in range(6):
                slab((i*1.77,y-.18+k*.07,z+.033),(.085,.025,.017),gold,.002,0)
        for j in range(6):
            x=(j-2.5)*.464
            slab((x,i*1.45,z+.045),(.38,.28,.04),steel,.023,.008)
            slab((x,i*1.45,z+.098),(.35,.25,.086),coal,.018,.006)
            for k in range(8):
                slab((x-.15+k*.044,i*1.30,z+.04),(.014,.077,.018),ti,.003,0)

# Storage. Four hot-swap caddies, each with a latch and perforated bezel.
level=0
for x in [-1.62,1.62]:
    for y in [-1.43,1.43]:
        dot((x,y,-.373),.36,.128,black,bevel=.021)
slab((0,0,-.305),(3.885,3.488,.1),coal,.215,.026,n=12)
slab((0,0,-.025),(4,3.6,.566),ivory,.202,.042,n=12)
slab((0,0,.255),(3.94,3.545,.037),steel,.189,.008,n=10)
slab((0,0,.29),(3.985,3.584,.05),ti,.196,.011,n=10)
board(.33)
for i in range(4):
    x=(i-1.5)*.871
    port(x,-.022,.828,.374,deep,.018,-1.801,.038)
    port(x,-.022,.789,.328,steel,.02,-1.813,.028)
    port(x-.032,-.022,.688,.288,coal,.012,-1.825,.02)
    for u in range(9):
        for v in range(3):
            dot((x-.315+u*.062,-1.832,-.093+v*.071),.043,.004,void,front)
    port(x+.222,-.022,.088,.238,ink,.021,-1.838,.015)
    port(x+.222,.038,.052,.067,amber,.009,-1.85)
    port(x+.347,.039,.02,.118,glow,.012,-1.826,.01)
    port(x+.347,-.092,.02,.079,deep,.012,-1.826,.01)
for j in range(37):
    y=-1.479+j*.082
    edge(y,-.018,.045,.312,steel,.006,2.001,.022,0)
    edge(y,-.014,.032,.296,deep,.005,2.003,.016,0)

# Signal midplate. A coated aluminum frame inside a translucent orange lip.
level=1
slab((0,0,-.19),(3.84,3.442,.094),deep,.165,.018,n=10)
slab((0,0,-.132),(3.962,3.56,.058),amber,.185,.012,n=12)
slab((0,0,.012),(3.93,3.54,.274),amber,.186,.027,n=12)
slab((0,0,.019),(4.003,3.609,.298),shell,.209,.033,n=12)
slab((0,0,.174),(3.94,3.536,.032),amber,.19,.008,n=12)
slab((0,0,.203),(3.618,3.214,.046),coal,.138,.009,n=10)
slab((0,0,.227),(3.495,3.093,.026),pcb,.1,.006,n=10)
corners(.191,.087,.171)
for i in range(28):
    x=(i-13.5)*.115
    slab((x,-1.417,.25),(.088,.166,.051),steel,.01,.003)
    slab((1.583,x*.88,.256),(.2,.085,.046),coal,.009,.003)
for i in range(5):
    x=-1.55+.112*i
    port(x,.022,.047,.106,ink,.004,-1.805,.009)
for i in range(18):
    edge(.084+i*.078,.025,.022,.11,amber,.007,2.002,.01)
port(1.234,.024,.831,.118,amber,.014,-1.806,.04)
port(1.234,.024,.744,.043,light,.008,-1.815,.02)

# Compute. Finned black heat sink and two copper-lined network jacks.
level=2
slab((0,0,-.222),(3.87,3.48,.095),steel,.177,.012,n=10)
slab((0,0,-.153),(3.99,3.589,.073),coal,.202,.012,n=12)
slab((0,0,.016),(3.866,3.464,.32),deep,.167,.016,n=10)
slab((0,0,.202),(4,3.60,.083),coal,.202,.016,n=12)
slab((0,0,.249),(3.91,3.514,.031),ti,.182,.006,n=12)
for i in range(34):
    port(-1.754+i*.061,.02,.033,.334,coal,.21,-1.707,.007,.006)
for i in range(48):
    edge(-1.599+i*.068,.02,.037,.325,coal,.263,1.881,.006,.005)
port(1.025,.02,1.395,.326,pcb,.142,-1.729,.028)
for x in [.63,1.16]:
    port(x,.02,.426,.258,steel,.037,-1.808,.024)
    port(x,.02,.391,.224,chrome,.025,-1.836,.023)
    port(x,.008,.332,.162,void,.018,-1.856,.011)
    port(x,.094,.157,.04,void,.018,-1.856,.009)
    for j in range(8):port(x-.123+j*.035,-.044,.014,.042,gold,.005,-1.869,.003)
for i in range(2):dot((1.56,-1.802,-.042+i*.118),.051,.018,glow if i else steel,front)
board(.281)
for i in range(2):
    for j in range(18):
        slab(((i-.5)*1.462,(j-8.5)*.119,.352),(1.32,.042,.106),steel,.011,.005)

# Upper shell. A grille in the lid and a fine parting line at the bezel.
level=3
slab((0,0,-.224),(3.865,3.48,.102),coal,.174,.021,n=10)
slab((0,0,-.153),(3.983,3.586,.087),ti,.194,.019,n=12)
slab((0,0,-.106),(3.97,3.568,.036),steel,.19,.006,n=12)
slab((0,0,.079),(4,3.6,.366),ivory,.218,.05,n=14)
slab((0,0,.256),(3.895,3.495,.037),steel,.19,.01,n=12)
slab((0,0,.275),(3.869,3.469,.048),white,.184,.017,n=12)
mark(0,-.088,.3,1.032,ink)
corners(.301,.09,.275)
for i in range(23):
    x=(i-11)*.114
    slab((x,1.12,.30),(.047,.497,.006),ti,.024,0)
    slab((x,1.12,.303),(.032,.475,.003),pcb,.016,0)
for j in range(21):
    for k in range(3):
        dot((2.002,.007+j*.071,.023+k*.064),.043,.008,steel,side)
        dot((2.006,.007+j*.071,.025+k*.064),.036,.003,ink,side)
for j in range(3):
    x=-1.561+j*.135
    dot((x,-1.803,.087),.085,.01,steel,front,.003)
    dot((x,-1.811,.087),.061,.011,glow if j==0 else ink,front,.004)
port(1.303,.082,.657,.07,steel,.008,-1.8,.034)
port(1.303,.082,.619,.042,ink,.006,-1.806,.021)
port(1.162,.082,.319,.027,glow,.006,-1.811,.014)
text('S R V  –  0 1',(-1.022,-1.101,.302),.092,steel)
# Factory serial barcode
cursor=-1.416
for k in range(31):
    width=[.009,.024,.013,.011,.02,.008,.01][int((k*k+2*k+3)%7)]
    slab((cursor,-1.265,.301),(width,.158,.002),coal,.001,0)
    cursor+=width+.012
level=None

def area(name,pos,power,size,color=(1,1,1),spread=pi):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=power; data.shape='DISK'; data.size=size; data.color=color; data.spread=spread
    obj=add(name,data,pos)
    obj.rotation_euler=(Vector((0,0,1.55))-Vector(pos)).to_track_quat('-Z','Y').to_euler()
area('Key',(-4.2,-4.7,9),805,5.6,(1,.979,.938))
area('Strip',(-2,4,7),345,4.2,(1,.998,.982))
area('Fill',(4,-7,4),165,5,(.94,.96,1))
area('Rim',(5,3.5,6.5),120,3.8)
cam_data=bpy.data.cameras.new('Orthographic')
cam=add('Camera',cam_data,(0,0,0))
scene.camera=cam
cam_data.type='ORTHO'
cam_data.ortho_scale=5.70*max(1,scene.render.resolution_y/W)
yaw=math.radians(37); angle=math.radians(24)
dir=Vector((sin(yaw)*cos(angle),-cos(yaw)*cos(angle),sin(angle)))
cam.rotation_euler=(-dir).to_track_quat('-Z','Y').to_euler()
for idx in (range(4) if target=='layers' else [target]):
    h=1.82 if idx=='all' else levels[int(idx)]
    for i,group in enumerate(modules):
        for obj in group:obj.visible_camera=(idx=='all' or i==int(idx))
    cam.location=dir*19+Vector((0,0,h))
    scene.render.filepath=os.path.join(out,'server-'+str(idx)+'.png')
    bpy.ops.render.render(write_still=True)
