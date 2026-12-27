"""Render project covers with Blender 4.3. Pass -- OUTPUT [width] [samples] [slug]."""
import os
import sys
from math import cos, pi, sin

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
folder = os.path.abspath(args[0])
width = int(args[1]) if len(args) > 1 else 720
samples = int(args[2]) if len(args) > 2 else 8
fontfile = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'


def add(data, pos):
    obj = bpy.data.objects.new(data.name, data)
    scene.collection.objects.link(obj)
    obj.location = pos
    return obj


def surface(name, color, metal=0, rough=.4, glow=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    inputs = mat.node_tree.nodes['Principled BSDF'].inputs
    inputs['Base Color'].default_value = (*color, 1)
    inputs['Metallic'].default_value = metal
    inputs['Roughness'].default_value = rough
    inputs['Emission Color'].default_value = (*color, 1)
    inputs['Emission Strength'].default_value = glow
    return mat


def setup(slug):
    global scene, font, ink, graphite, steel, white, orange, led
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = samples
    scene.cycles.max_bounces = 4
    scene.cycles.sample_clamp_indirect = 2
    scene.cycles.use_denoising = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = width
    scene.render.resolution_y = round(width * .625)
    scene.render.filepath = os.path.join(folder, slug + '.png')
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.world = bpy.data.worlds.new('Studio')
    scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.2, .22, .26, 1)
    font = bpy.data.fonts.load(fontfile) if os.path.isfile(fontfile) else bpy.data.fonts[0]
    ink = surface('Recess', (.003, .004, .006), .14, .68)
    graphite = surface('Graphite', (.034, .039, .047), .48, .34)
    steel = surface('Steel', (.39, .42, .47), .84, .28)
    white = surface('Porcelain', (.81, .83, .86), .23, .35)
    orange = surface('Signal orange', (1, .092, .004), .22, .31, .08)
    led = surface('Indicator', (1, .15, .005), .06, .29, 2.4)


def camera(pos, z, scale=10):
    lens = bpy.data.cameras.new('Lens')
    lens.type = 'ORTHO'
    lens.ortho_scale = scale
    scene.camera = add(lens, pos)
    scene.camera.rotation_euler = (Vector((0, 0, z)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()


def light(pos, watts, size, color=(1, 1, 1)):
    data = bpy.data.lights.new('Softbox', 'AREA')
    data.size, data.energy, data.color = size, watts, color
    add(data, pos).rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()


def label(body, pos, size, mat):
    data = bpy.data.curves.new('Etching', 'FONT')
    data.body, data.size, data.font = body, size, font
    data.align_x = data.align_y = 'CENTER'
    data.materials.append(mat)
    add(data, pos)


def slab(pos, size, mat, radius=.01, bevel=0, taper=0):
    """Rounded plate, optionally narrowing at the top like a keycap."""
    w, h, depth = size
    r = min(w / 2 - taper, h / 2 - taper, radius) * .999
    vertices = []
    for z, inset in [(-depth/2, 0), (depth/2, taper)]:
        for k, (u, v) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
            for i in range(9):
                a = (k + i / 8) * pi / 2
                vertices.append((u * (w/2 - r - inset) + r*cos(a),
                                 v * (h/2 - r - inset) + r*sin(a), z))
    n = len(vertices) // 2
    faces = [list(reversed(range(n))), list(range(n, 2*n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, j+n, i+n))
    geo = bpy.data.meshes.new(mat.name)
    geo.from_pydata(vertices, [], faces)
    geo.materials.append(mat)
    for face in list(geo.polygons)[2:]:
        face.use_smooth = True
    obj = add(geo, pos)
    if bevel:
        edge = obj.modifiers.new('Edge', 'BEVEL')
        edge.width, edge.segments, edge.harden_normals = bevel, 5, True
        edge.angle_limit = .55
        obj.modifiers.new('Normals', 'WEIGHTED_NORMAL').keep_sharp = True
    return obj


def disc(x, y, z, d, mat):
    slab((x, y, z), (d, d, .012), mat, d/2, .004)


def screw(x, y, z):
    disc(x, y, z, .19, ink)
    disc(x, y, z+.007, .155, steel)
    slab((x, y, z+.014), (.12, .025, .005), ink).rotation_euler.z = x+y


def quantniti():
    # An illustrative sequence of candles. The body and wick are separate machined parts.
    camera((-1.45, -6, 11), .33)
    panel = surface('Vermilion', (.86, .078, .001), .35, .48, .055)
    grid = surface('Grid', (.51, .034, .002), .23, .46)
    slab((0, 0, -.1), (22, 20, .2), panel)
    for i in range(-8, 9):
        p = i * .83
        slab((p, 0, .001), (.016, 17, .005), grid)
        slab((0, p, .001), (17, .016, .005), grid)
        for j in range(-4, 5):
            disc(p, j*.83, .004, .055, grid)
    # Open and close are in local panel units.
    levels = [-.6, .3, -.8, -.4, .45, .18, -.92, -.58, .86, 1.21, .32, -.34, .13, 1.29, .61, .8]
    for i, (start, end) in enumerate(zip(levels, levels[1:])):
        x = (i - 7) * .83
        y, h = (start + end)/2, abs(end - start)
        mat = white if end > start else graphite
        wick = h + [.94, 1.37, 1.05, 1.68][i % 4]
        slab((x, y, .24), (.085, wick, .095), mat, .04, .032)
        slab((x, y, .265), (.445, h, .46), mat, .052, .032)
    light((-5, 4, 8), 690, 3)
    light((6, 4, 5), 295, 4)
    light((-1, -7, 3), 260, 5)


def quizgenai():
    camera((1.8, -7, 9), .53)
    deck = surface('Anodized aluminium', (.05, .056, .069), .67, .42)
    rubber = surface('Rubber', (.011, .014, .019), .12, .54)
    slab((0, 0, -.2), (24, 24, .4), rubber)
    slab((0, 0, .055), (13, 5.16, .19), deck, .42, .08)
    slab((0, 0, .16), (8.44, 2.56, .1), graphite, .28, .045)
    slab((0, 0, .21), (8.25, 2.37, .05), ink, .2, .018)
    for i, letter in enumerate('ABCD'):
        x = (i - 1.5) * 2
        active = letter == 'C'
        top = 1.4 if active else 1.02
        slab((x, 0, .38), (1.72, 1.72, .26), rubber, .19, .04)
        slab((x, 0, .52), (1.55, 1.55, .07), led if active else steel, .18, .022)
        slab((x, 0, .61), (1.49, 1.49, .14), graphite, .15, .025)
        slab((x, 0, top-.335), (1.89, 1.89, .67), orange if active else graphite, .21, .084, .145)
        label(letter, (x, 0, top+.002), 1.22, white)
        slab((x, -1.56, .159), (.34, .077, .027), led if active else ink, .04, .013)
    for s in (-1, 1):
        for t in (-1, 1):
            screw(4.57*s, 2.09*t, .15)
        for i in range(-29, 30):
            slab((i*.14, s*3.49, .005), (.065, 1.22, .02), ink, .035, .008)
        for i in range(4):
            slab((s*(4.6+i*.21), 0, .15), (.094, 1.87, .02), ink, .048, .008)
    label('QUIZGENAI   /   INPUT', (-2.85, 1.86, .152), .235, steel)
    for i in range(12):
        disc(2.18+i*.145, 1.86, .15, .068, led if i < 3 else ink)
    light((-5, 4, 7), 790, 5)
    light((6, 3, 3), 780, 4, (.76, .86, 1))
    light((1, -5, 8), 670, 6)


def guardian():
    camera((-1.4, -5, 10), .2)
    porcelain = surface('Enamel', (.62, .65, .69), .32, .4)
    foil = surface('Titanium', (.36, .39, .43), .77, .35)
    slab((0, 0, -.18), (20, 18, .35), porcelain)
    slab((0, 0, .005), (17, 4.92, .05), foil, .025, .02)
    slab((0, 0, .035), (17, 4.82, .1), white, .04, .035)
    for side in (-1, 1):
        for row in range(4):
            for i in range(-33, 34):
                disc((i + .5*(row % 2))*.21, side*(2.7 + row*.18), 0, .095, graphite)
        for i in range(-60, 61):
            height = .19 if i % 5 == 0 else .075
            slab((i*.11, side*(2.19-height/2), .086), (.018, height, .004), foil)
    # A snippet of speech with one interval marked for review.
    peaks = [1.42, .93, .28, .19, .51, .85, 1.11, .64, .26, .37, .97, 1.37,
             .82, .44, .21, .14, .35, .88, 1.61, 1.09, .65, 1.31, .87, .51,
             .22, .17, .28, .73, .92, .49, .33, .69, 1.37, 1.74, .87, .4,
             .26, .16, .41, .99, .79, .28, .32]
    for i, peak in enumerate(peaks):
        x = (i - 21)*.285
        marked = 16 <= i <= 23
        slab((x, 0, .11), (.238, peak*2+.04, .06), foil, .119, .017)
        slab((x, 0, .245), (.21, peak*2, .255), orange if marked else graphite, .105, .041)
    for x in (-1.568, .713):
        for s in (-1, 1):
            slab((x, s*1.69, .097), (.043, .34, .02), orange)
            slab((x + (.11 if x < 0 else -.11), s*1.839, .097), (.26, .043, .02), orange)
    light((-3, 5, 7), 830, 3.5)
    light((5, -4, 8), 550, 6, (.84, .92, 1))
    light((-3, -6, 2), 255, 4)


def trace(points, z, mat, thickness, loop=False):
    curve = bpy.data.curves.new('Contour', 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth, curve.bevel_resolution = thickness, 3
    curve.materials.append(mat)
    spline = curve.splines.new('BEZIER')
    spline.bezier_points.add(len(points) - 1)
    spline.use_cyclic_u = loop
    for point, (x, y) in zip(spline.bezier_points, points):
        point.co = (x, y, z)
        point.handle_left_type = point.handle_right_type = 'AUTO'
    add(curve, (0, 0, 0))


def brain_mri():
    camera((1.7, -6, 11), .35)
    blue = surface('Cobalt', (.009, .028, .33), .55, .29, .06)
    film = surface('Film', (.003, .016, .13), .46, .26)
    edge = surface('Exposed edge', (.055, .27, .97), .4, .26, .45)
    ice = surface('Lightbox', (.42, .74, 1), .35, .32, .55)
    heat = surface('Activation', (1, .039, .001), .23, .34, .55)
    slab((0, 0, -.4), (24, 24, .6), blue)
    # Stylized, hand-drawn axial contours. No patient data.
    outline = [(0, 1.69), (.62, 1.55), (1.06, 1.03), (1.3, .19),
               (1.27, -.66), (.88, -1.38), (0, -1.67)]
    folds = [
        [(.1, 1.43), (.46, 1.36), (.65, 1.17), (.85, 1.04), (.9, .79),
         (1.08, .61), (1.04, .36), (1.16, .08), (1.06, -.12), (1.14, -.36),
         (1.03, -.64), (.97, -.95), (.73, -1.08), (.58, -1.35), (.15, -1.44),
         (.08, -.91), (.15, -.62), (.07, .01), (.13, .74)],
        [(.36, 1.38), (.42, 1.11), (.28, .86), (.49, .72), (.62, .46)],
        [(.87, 1.03), (.61, .94), (.67, .71), (.93, .55)],
        [(1.1, .18), (.91, .28), (.72, .11), (.8, -.1), (1.08, -.13)],
        [(.17, .56), (.34, .55), (.48, .28), (.36, -.08), (.47, -.45), (.7, -.53)],
        [(1.03, -.65), (.83, -.36), (.63, -.28)],
        [(.12, -.78), (.44, -.78), (.65, -1), (.95, -.91)],
        [(.25, -1.41), (.43, -1.14), (.24, -1.02)],
    ]
    for i in range(-2, 3):
        x = i*3.97
        z = .55 if i == 0 else .13
        slab((x, 0, z-.35), (3.89, 4.68, .68), blue, .15, .055)
        slab((x, 0, z), (3.8, 4.56, .069), edge, .14, .025)
        slab((x, 0, z+.037), (3.75, 4.51, .053), film, .115, .019)
        z += .069
        label('AX  /  %02d' % (16 + i), (x-1.18, 1.94, z), .196, ice)
        label('L', (x+1.54, 0, z), .21, ice)
        label('R', (x-1.54, 0, z), .21, ice)
        for j in range(-14, 15):
            slab((x+j*.1, -1.973, z), (.016, .13 if j%5 == 0 else .067, .012), ice)
        factor = 1 - abs(i)*.105
        for scale, mat in [(1.03, edge), (.982, ice)]:
            skull = outline + [(-u, v) for u, v in reversed(outline[1:-1])]
            trace([(x+u*scale*factor, v*scale*factor) for u, v in skull], z, mat, .021, True)
        for side in (1, -1):
            for j, fold in enumerate(folds):
                trace([(x+u*side*factor, v*factor) for u, v in fold],
                      z+.02, ice if i == 0 else edge, .039 if j == 0 else .031, j == 0)
        if i == 0:
            for j, mat in enumerate((heat, orange, led)):
                disc(.68, .48, z+.096+j*.014, .52-j*.144, mat)
    light((3, 5, 7), 640, 5, (.49, .67, 1))
    light((-6, 2, 3), 830, 4, (.16, .45, 1))
    light((1, -5, 4), 530, 3, (.23, .48, 1))


scenes = {'quantniti': quantniti, 'quizgenai': quizgenai, 'guardian-ai': guardian, 'brain-mri': brain_mri}
for slug, render in scenes.items():
    if len(args) > 3 and not args[3].startswith('--') and args[3] != slug:
        continue
    setup(slug)
    render()
    bpy.ops.render.render(write_still=True)
