"""Build the Mila character, playroom, and fallback still. Run with Blender 4.3+."""
import math
from pathlib import Path

import bpy
from mathutils import Vector

OUTPUT = Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)


def linear(value):
    value /= 255
    return value / 12.92 if value < 0.04045 else ((value + 0.055) / 1.055) ** 2.4


def material(name, color, roughness=.63):
    rgba = tuple(linear(int(color[i:i + 2], 16)) for i in (0, 2, 4)) + (1,)
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = rgba
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = rgba
    shader.inputs["Roughness"].default_value = roughness
    return mat


skin = material("Peach ceramic", "EAB489")
warm_skin = material("Warm skin", "E5A176")
blush = material("Freckled blush", "D18871")
freckle = material("Honey freckles", "AB694C")
hair = material("Chestnut clay", "644231")
lock = material("Chestnut highlights", "825742")
cream = material("Oat cotton", "FCEDCE")
shirt = material("Soft pink knit", "F3BAA5")
melon = material("Clay pink", "CD806F")
teal = material("Sage corduroy", "549789")
seam = material("Sage stitching", "8BB7A3")
dark_teal = material("Deep sage", "3B746B")
gold = material("Honey linen", "F4C569")
shoe = material("Grape leather", "6F5269", .38)
sole = material("Rubber soles", "EDDCBA")
eye_white = material("Warm porcelain", "FFF7E5", .31)
iris = material("Hazel", "98633D", .28)
iris_rim = material("Iris rim", "543826", .36)
dark = material("Deep espresso", "34221D", .28)
mouth = material("Smile", "783B35")
tongue = material("Soft rose", "D47972")
mint = material("Platform jade", "A8CBB7")
floor = material("Playroom floor", "EDD9B7")
wall = material("Playroom wall", "F4E6CA")
window_frame = material("Window frame", "FEF4D9")
glass = material("Pale blue sky", "AACBCC")
leaf = material("Foliage", "70906A")
lilac = material("Lilac cork", "BCA6BE")


def parent(obj, group):
    if group:
        obj.parent = group
        obj.matrix_parent_inverse = group.matrix_world.inverted()
    return obj


def empty(name, at, group=None):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.location = at
    parent(obj, group)
    bpy.context.view_layer.update()
    return obj


def shape(obj, name, mat, group=None):
    obj.name = name
    obj.data.materials.append(mat)
    if obj.type == "MESH":
        for face in obj.data.polygons:
            face.use_smooth = True
    return parent(obj, group)


def oval(name, at, size, mat, group=None, segments=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=16, location=at)
    obj = shape(bpy.context.object, name, mat, group)
    obj.scale = size
    return obj


def block(name, at, size, mat, group=None, bevel=.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at)
    obj = bpy.context.object
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    edge = obj.modifiers.new("Rounded edges", "BEVEL")
    edge.width = bevel
    edge.segments = 4
    bpy.ops.object.modifier_apply(modifier=edge.name)
    normals = obj.modifiers.new("Soft corner normals", "WEIGHTED_NORMAL")
    bpy.ops.object.modifier_apply(modifier=normals.name)
    return shape(obj, name, mat, group)


def cylinder(name, at, radius, height, mat, group=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=radius, depth=height, location=at)
    obj = bpy.context.object
    edge = obj.modifiers.new("Soft rim", "BEVEL")
    edge.width = min(.04, height / 3)
    edge.segments = 4
    bpy.ops.object.modifier_apply(modifier=edge.name)
    normals = obj.modifiers.new("Soft rim normals", "WEIGHTED_NORMAL")
    bpy.ops.object.modifier_apply(modifier=normals.name)
    return shape(obj, name, mat, group)


def tube(name, points, radius, mat, group=None, widths=None):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 12
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    curve.use_fill_caps = True
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for index, (point, coords) in enumerate(zip(spline.bezier_points, points)):
        point.co = coords
        point.handle_left_type = point.handle_right_type = "AUTO"
        if widths:
            point.radius = widths[index]
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    shape(obj, name, mat, group)
    return obj


def mesh(name, points, faces, mat, group):
    data = bpy.data.meshes.new(name)
    data.from_pydata(points, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return shape(obj, name, mat, group)


def limb(name, start, end, width, depth, mat, group):
    direction = Vector(end) - Vector(start)
    obj = oval(name, (Vector(start) + Vector(end)) / 2, (width, depth, direction.length / 2 + .04), mat, group)
    obj.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    return obj


def flower(name, x, y, z, size, group):
    for count in range(5):
        angle = count * math.tau / 5
        oval(name + " petal", (x + size * .48 * math.cos(angle), y, z + size * .48 * math.sin(angle)),
             (size * .29, size * .14, size * .29), cream, group, 12)
    oval(name + " center", (x, y - size * .12, z), (size * .32, size * .18, size * .32), gold, group, 12)


girl = empty("Mila", (0, 0, .14))
body = empty("Body", (0, 0, .78), girl)
oval("Shirt", (0, 0, 1.23), (.307, .216, .288), shirt, body)
oval("Collar", (0, -.037, 1.426), (.153, .143, .063), cream, body)
oval("Neck", (0, -.004, 1.487), (.109, .111, .14), skin, body)

sections = [(1.37, .191, .145), (1.282, .225, .186), (1.139, .247, .223),
            (1.057, .26, .218), (.88, .352, .24), (.754, .416, .265), (.723, .414, .264)]
steps = 80
points = []
for ring, (z, rx, ry) in enumerate(sections):
    for index in range(steps):
        angle = math.tau * index / steps
        fold = 1 + math.cos(12 * angle) * .029 * max(0, ring - 2)
        points.append((rx * fold * math.cos(angle), ry * fold * math.sin(angle), z))
faces = [(r * steps + i, (r + 1) * steps + i, (r + 1) * steps + (i + 1) % steps, r * steps + (i + 1) % steps)
         for r in range(len(sections) - 1) for i in range(steps)]
faces.append(tuple(range(steps)))
faces.append(tuple(range(len(sections) * steps - 1, (len(sections) - 1) * steps - 1, -1)))
dress = mesh("Gathered pinafore", points, faces, teal, body)
sub = dress.modifiers.new("Fabric drape", "SUBSURF")
sub.levels = 1
block("Pinafore bib", (0, -.193, 1.228), (.375, .111, .226), teal, body, .055)
block("Bib pocket", (0, -.254, 1.194), (.152, .024, .112), dark_teal, body, .027)
tube("Pocket stitch", [(-.061, -.267, 1.218), (-.053, -.269, 1.16), (0, -.27, 1.148), (.053, -.269, 1.16),
                        (.061, -.267, 1.218)], .004, seam, body)
flower("Pocket daisy", .006, -.273, 1.19, .038, body)
for side in (-1, 1):
    strap = block("Pinafore strap", (.138 * side, -.195, 1.358), (.073, .043, .18), teal, body, .02)
    strap.rotation_euler.x = .24
    oval("Wooden button", (.145 * side, -.245, 1.299), (.026, .016, .026), gold, body, 16)
    oval("Button dimple", (.145 * side, -.261, 1.299), (.007, .003, .007), freckle, body, 12)
    tube("Waist stitch", [(0, -.219, 1.045), (.164 * side, -.188, 1.045), (.238 * side, -.092, 1.049)], .004, seam, body)

head = empty("Head", (0, -.005, 1.55), body)
oval("Face", (0, -.007, 1.893), (.422, .36, .453), skin, head, 40)
hair_points = [(0, -.009, 2.371)]
for ring in range(1, 15):
    for index in range(64):
        a = math.tau * index / 64
        facing = max(0, -math.sin(a))
        edge = 1.19 + .93 * (1 - facing) + .03 * math.sin(4 * a)
        p = edge * ring / 14
        hair_points.append((.449 * math.sin(p) * math.cos(a), -.009 + .389 * math.sin(p) * math.sin(a), 1.899 + .472 * math.cos(p)))
hair_faces = [(0, i + 1, (i + 1) % 64 + 1) for i in range(64)]
for r in range(13):
    hair_faces.extend((1 + r * 64 + i, 1 + (r + 1) * 64 + i, 1 + (r + 1) * 64 + (i + 1) % 64,
                       1 + r * 64 + (i + 1) % 64) for i in range(64))
mesh("Sculpted hair cap", hair_points, hair_faces, hair, head)
tube("Side swept fringe", [(-.32, -.218, 2.13), (-.192, -.32, 2.156), (-.04, -.352, 2.228),
                            (.111, -.298, 2.28), (.223, -.23, 2.264)], .088, hair, head, [.44, .91, 1.03, .92, .31])
tube("Fringe highlight", [(-.29, -.281, 2.167), (-.164, -.376, 2.196), (-.026, -.398, 2.264),
                          (.094, -.354, 2.305)], .012, lock, head, [.15, 1, .72, .12])
tube("Fringe highlight thin", [(-.245, -.32, 2.136), (-.126, -.405, 2.178), (.009, -.423, 2.248)], .008, lock, head, [.1, .9, .12])
for side in (-1, 1):
    oval("Ear", (side * .408, -.01, 1.855), (.073, .071, .099), skin, head)
    oval("Ear color", (side * .438, -.063, 1.862), (.025, .012, .049), warm_skin, head)
    oval("Twisted bun", (side * .319, .225, 2.146), (.159, .143, .157), hair, head)
    tube("Bun detail", [(side * .238, .155, 2.221), (side * .347, .138, 2.246), (side * .423, .18, 2.168)],
         .016, lock, head, [.16, .8, .16])
    eye = empty("EyeL" if side < 0 else "EyeR", (side * .158, -.321, 1.967), head)
    oval("Sclera", (side * .158, -.322, 1.967), (.099, .032, .112), eye_white, eye)
    oval("Iris rim", (side * .152, -.351, 1.966), (.062, .016, .078), iris_rim, eye)
    oval("Amber iris", (side * .152, -.363, 1.967), (.053, .012, .067), iris, eye)
    oval("Pupil", (side * .151, -.372, 1.971), (.034, .012, .052), dark, eye)
    oval("Eye catchlight", (side * .152 - .019, -.385, 1.999), (.017, .006, .020), eye_white, eye, 16)
    oval("Eye catchlight small", (side * .152 + .019, -.381, 1.951), (.007, .004, .008), cream, eye, 12)
    tube("Upper eyelash", [(side * .065, -.328, 1.991), (side * .14, -.352, 2.073),
                           (side * .226, -.321, 2.04), (side * .252, -.294, 2.009)],
         .012, hair, eye, [.31, .76, 1, .15])
    tube("Eyebrow", [(side * .071, -.333, 2.102), (side * .139, -.339, 2.134), (side * .216, -.3, 2.115)],
         .019, hair, head, [.34, .87, .39])
    cheek = oval("Blush", (side * .252, -.282, 1.842), (.078, .018, .045), blush, head)
    cheek.rotation_euler.z = side * .55
    for i in range(3):
        oval("Freckle", (side * (.208 + i * .028), -.321 + i * .015, 1.862 - .008 * (i % 2)),
             (.004 + .001 * (i % 2), .002, .004), freckle, head, 12)
    empty("TapEyeL" if side < 0 else "TapEyeR", (side * .151, -.38, 1.969), head)

flower("Hair clip", .279, -.252, 2.173, .093, head)
nose = empty("Nose", (0, -.379, 1.854), head)
oval("Button nose", (0, -.374, 1.86), (.058, .067, .049), warm_skin, nose)
oval("Nose light", (-.015, -.421, 1.879), (.026, .022, .018), skin, nose, 16)
lips = empty("Mouth", (0, -.342, 1.751), head)
oval("Smile inside", (0, -.347, 1.751), (.074, .015, .035), mouth, lips)
oval("Lower lip", (0, -.36, 1.736), (.049, .006, .012), tongue, lips, 16)
tube("Smile corners", [(-.072, -.342, 1.769), (0, -.362, 1.737), (.072, -.342, 1.769)], .009, mouth, head, [.46, .85, .46])
empty("TapHead", (0, -.249, 2.184), head)
empty("TapNose", (0, -.429, 1.856), nose)
empty("TapMouth", (0, -.367, 1.75), head)

for side, suffix in [(-1, "L"), (1, "R")]:
    shoulder = (side * .265, 0, 1.343)
    elbow = (side * .422, -.012, 1.124)
    wrist = (side * .443, -.085, .968)
    arm = empty("Arm" + suffix, shoulder, body)
    forearm = empty("Elbow" + suffix, elbow, arm)
    limb("T-shirt sleeve", shoulder, (side * .351, -.001, 1.219), .115, .114, shirt, arm)
    limb("Sleeve border", (side * .33, -.001, 1.245), (side * .372, -.001, 1.19), .096, .103, cream, arm)
    limb("Upper arm", (side * .354, -.001, 1.217), elbow, .064, .069, skin, arm)
    limb("Forearm", elbow, wrist, .063, .063, skin, forearm)
    palm = empty("Hand" + suffix, wrist, forearm)
    oval("Palm", (side * .453, -.095, .919), (.079, .048, .078), skin, palm)
    limb("Thumb", (side * .399, -.107, .943), (side * .372, -.129, .912), .025, .025, skin, palm)
    for i, length in enumerate((.042, .05, .048, .038)):
        x = side * (.405 + i * .029)
        oval("Finger", (x, -.102, .88), (.019, .027, length), skin, palm, 16)
    empty("TapHand" + suffix, (side * .455, -.141, .911), palm)

    leg = empty("Leg" + suffix, (.155 * side, .012, .737), girl)
    limb("Leg", (.155 * side, .015, .762), (.164 * side, -.009, .307), .1, .093, skin, leg)
    limb("Cotton sock", (.164 * side, -.012, .354), (.171 * side, -.013, .257), .105, .104, cream, leg)
    oval("Sock cuff", (.164 * side, -.013, .346), (.108, .109, .022), cream, leg)
    oval("Shoe sole", (.175 * side, -.082, .164), (.14, .206, .031), sole, leg)
    oval("Mary Jane shoe", (.175 * side, -.09, .222), (.135, .196, .079), shoe, leg)
    oval("Sock over shoe", (.174 * side, .005, .269), (.093, .095, .041), cream, leg)
    tube("Shoe strap", [(.071 * side, -.09, .243), (.173 * side, -.074, .302), (.285 * side, -.078, .243)],
         .017, shoe, leg)
    oval("Shoe buckle", (.263 * side, -.101, .27), (.022, .018, .015), gold, leg, 16)
    empty("TapFoot" + suffix, (.175 * side, -.23, .217), leg)


room = empty("Playroom", (0, 0, 0))
block("Sand floor", (0, 0, -.07), (22, 20, .14), floor, room, .04)
block("Back wall", (0, 2.57, 3.95), (22, .27, 8), wall, room, .06)
cylinder("Play mat", (0, 0, .037), 1.09, .074, dark_teal, room)
cylinder("Stage surface", (0, 0, .098), 1.068, .07, mint, room)


def arch(name, x, y, bottom, width, height, mat):
    radius = width / 2
    spring = bottom + height - radius
    points = [(x - radius, y, bottom), (x + radius, y, bottom)]
    points.extend((x + radius * math.cos(math.pi * i / 28), y, spring + radius * math.sin(math.pi * i / 28))
                  for i in range(29))
    return mesh(name, points, [tuple(range(len(points)))], mat, room)


arch("Arched window casing", -1.6, 2.423, .55, 1.49, 2.57, window_frame)
arch("Window sky", -1.6, 2.412, .66, 1.28, 2.37, glass)
oval("Sun through the window", (-1.92, 2.408, 2.46), (.17, .016, .17), gold, room)
oval("Distant green hill", (-1.72, 2.398, 1.24), (.45, .016, .25), mint, room)
oval("Distant soft hill", (-1.35, 2.393, 1.1), (.37, .016, .17), seam, room)
block("Window vertical mullion", (-1.6, 2.391, 1.793), (.055, .027, 2.25), window_frame, room, .012)
block("Window crossbar", (-1.6, 2.383, 1.725), (1.29, .035, .055), window_frame, room, .012)
block("Window sill", (-1.6, 2.294, .64), (1.57, .26, .083), cream, room, .029)

toy = block("Soft coral block", (-1.27, -.43, .126), (.272, .272, .252), melon, room)
toy.rotation_euler.z = -.24
toy = block("Golden block", (-1.37, -.38, .335), (.206, .204, .18), gold, room, .043)
toy.rotation_euler.z = .34
toy = block("Lilac block", (-1.61, -.41, .098), (.235, .217, .197), lilac, room, .045)
toy.rotation_euler.z = -.44
oval("Lilac cotton ball", (1.27, -.31, .184), (.191, .191, .185), lilac, room)
oval("Celadon cushion", (1.48, .54, .137), (.45, .329, .136), mint, room)
oval("Peach cushion", (1.57, .67, .316), (.332, .248, .111), melon, room)
cylinder("Plant pot", (1.62, 1.46, .197), .209, .39, cream, room)
cylinder("Pot rim", (1.62, 1.46, .387), .227, .078, gold, room)
cylinder("Pot soil", (1.62, 1.46, .428), .189, .02, hair, room)
for i, (offset, height) in enumerate([(-.23, .86), (-.13, 1.035), (.02, 1.14), (.164, .98), (.29, .785)]):
    x = 1.62 + offset
    y = 1.46 - .06 * (i % 2)
    tube("Plant stem", [(1.62, 1.46, .429), (1.62 + offset / 3, y, height - .18), (x, y, height)],
         .014, leaf, room)
    foliage = oval("Plant leaf", (x, y, height + .077), (.087, .038, .16), leaf if i % 2 else mint, room)
    foliage.rotation_euler.y = offset * 2.55

# Convert the sculpted curves before export so the mesh and poster share their geometry.
for obj in list(bpy.data.objects):
    if obj.type == "CURVE":
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.convert(target="MESH")

# Keep the articulated pivots, but join static meshes on each pivot by material.
groups = {}
for obj in bpy.context.scene.objects:
    if obj.type == "MESH" and len(obj.data.materials) == 1 and not obj.modifiers:
        groups.setdefault((obj.parent, obj.data.materials[0]), []).append(obj)
for objects in groups.values():
    if len(objects) > 1:
        bpy.ops.object.select_all(action="DESELECT")
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.join()

bpy.ops.export_scene.gltf(filepath=str(OUTPUT / "mila-raw.glb"), export_format="GLB", export_animations=False)


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def area(name, position, energy, color, size):
    lamp = bpy.data.lights.new(name, "AREA")
    lamp.energy, lamp.color, lamp.shape, lamp.size = energy, color, "DISK", size
    obj = bpy.data.objects.new(name, lamp)
    bpy.context.collection.objects.link(obj)
    obj.location = position
    aim(obj, (0, 0, 1.1))


area("Sunlit key", (-3.5, -4, 5.7), 620, (1, .89, .72), 4)
area("Window bounce", (3.5, -1.5, 3.7), 270, (.74, .88, 1), 5)
area("Rim", (1.6, 2.1, 4), 440, (1, .83, .64), 3)
bpy.ops.object.camera_add(location=(.38, -7, 2.7))
camera = bpy.context.object
aim(camera, (0, 0, 1.23))
camera.data.type = "ORTHO"
camera.data.ortho_scale = 4.4
scene = bpy.context.scene
scene.camera = camera
scene.render.engine = "CYCLES"
scene.cycles.samples = 64
scene.cycles.use_denoising = False
scene.world.color = (.38, .38, .38)
scene.render.resolution_x = 1000
scene.render.resolution_y = 760
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(OUTPUT / "mila-poster.png")
bpy.ops.render.render(write_still=True)
