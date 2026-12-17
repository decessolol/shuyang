"""Blender 5.3. Usage after -P rebuild-characters.py --
<directory with 14 original CHAR_N*.glb> <previous GLB containing CHAR_POSE_*> <new output.glb>
Use a separate output and inspect the faces and sole positions before replacing the runtime model.
"""
import os
import bpy
import bmesh

import sys
IN_DIR, ORIGINAL, OUT_GLB = sys.argv[sys.argv.index('--') + 1:]
os.makedirs(os.path.dirname(os.path.abspath(OUT_GLB)), exist_ok=True)

TARGET_HEIGHTS = [
    ("CHAR_N01_nixuezhu", 1.74),
    ("CHAR_N02_gate_guard", 1.76),
    ("CHAR_N03_mason", 1.74),
    ("CHAR_N04_constable", 1.75),
    ("CHAR_N05_boatman", 1.74),
    ("CHAR_N06_vendor", 1.72),
    ("CHAR_N07_waiter", 1.70),
    ("CHAR_N08_physician", 1.70),
    ("CHAR_N09_monk", 1.74),
    ("CHAR_N10_gardener", 1.73),
    ("CHAR_N11_woman", 1.60),
    ("CHAR_N12_maiden", 1.60),
    ("CHAR_N13_student", 1.54),
    ("CHAR_N14_child", 1.22),
]

bpy.ops.wm.read_factory_settings(use_empty=True)
root_col = bpy.context.scene.collection

imported_objs = []
for idx, (char_name, target_h) in enumerate(TARGET_HEIGHTS):
    glb_path = os.path.join(IN_DIR, f"{char_name}.glb")
    assert os.path.exists(glb_path), f"Missing {glb_path}"

    before_objs = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=glb_path)
    new_objs = [o for o in bpy.data.objects if o not in before_objs]
    new_meshes = [o for o in new_objs if o.type == 'MESH']
    assert len(new_meshes) >= 1, f"No meshes imported for {char_name}"

    # Bake transforms into each mesh, join if multiple
    for m in new_meshes:
        bpy.context.view_layer.update()
        mw = m.matrix_world.copy()
        for v in m.data.vertices:
            v.co = mw @ v.co
        m.matrix_world.identity()
        m.data.update()

    if len(new_meshes) > 1:
        bpy.ops.object.select_all(action='DESELECT')
        for m in new_meshes:
            m.select_set(True)
        bpy.context.view_layer.objects.active = new_meshes[0]
        bpy.ops.object.join()
        obj = bpy.context.view_layer.objects.active
    else:
        obj = new_meshes[0]

    # Remove leftover empties from import
    for o in new_objs:
        if o != obj and o.name in bpy.data.objects:
            bpy.data.objects.remove(o, do_unlink=True)

    obj.name = char_name
    obj.data.name = f"{char_name}_mesh"

    # Weld split vertices along UV seams (preserves loop UVs), remove tiny loose floaters, and fix flipped normals
    bm_fix = bmesh.new()
    bm_fix.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm_fix, verts=bm_fix.verts[:], dist=1e-4)
    bm_fix.faces.ensure_lookup_table()
    # Keep only significant connected components (removes stray horizontal lines / tiny floating specks)
    visited = set()
    comps = []
    for f in bm_fix.faces:
        if f in visited:
            continue
        stack = [f]
        comp = []
        visited.add(f)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for e in cur.edges:
                for lf in e.link_faces:
                    if lf not in visited:
                        visited.add(lf)
                        stack.append(lf)
        comps.append(comp)
    comps.sort(key=len, reverse=True)
    if len(comps) > 1:
        max_len = len(comps[0])
        drop_faces = []
        for c in comps[1:]:
            if len(c) < max(60, int(max_len * 0.03)):
                drop_faces.extend(c)
        if drop_faces:
            bmesh.ops.delete(bm_fix, geom=drop_faces, context='FACES')
            # Remove unused orphan verts
            orphan_verts = [v for v in bm_fix.verts if not v.link_faces]
            if orphan_verts:
                bmesh.ops.delete(bm_fix, geom=orphan_verts, context='VERTS')
            print(f"  [{char_name}] removed {len(drop_faces)} tiny loose floater faces")

    bmesh.ops.recalc_face_normals(bm_fix, faces=bm_fix.faces[:])
    bm_fix.to_mesh(obj.data)
    bm_fix.free()
    obj.data.update()

    # Detect & cleanly slice off bottom shadow disc / side shadow tab if present
    zs_raw = [v.co.z for v in obj.data.vertices]
    z_min_r, z_max_r = min(zs_raw), max(zs_raw)
    h_r = z_max_r - z_min_r
    shoe_pts = [v.co for v in obj.data.vertices if z_min_r + 0.022 * h_r <= v.co.z <= z_min_r + 0.055 * h_r]
    if shoe_pts:
        shoe_xmin, shoe_xmax = min(p.x for p in shoe_pts), max(p.x for p in shoe_pts)
        shoe_ymin, shoe_ymax = min(p.y for p in shoe_pts), max(p.y for p in shoe_pts)
        shoe_w = shoe_xmax - shoe_xmin
        shoe_d = shoe_ymax - shoe_ymin
        cut_z = None
        for step in range(0, 14):
            lo = z_min_r + (step * 0.002) * h_r
            hi = z_min_r + ((step + 1) * 0.002) * h_r
            pts = [v.co for v in obj.data.vertices if lo <= v.co.z < hi]
            if pts:
                pxmin, pxmax = min(p.x for p in pts), max(p.x for p in pts)
                pymin, pymax = min(p.y for p in pts), max(p.y for p in pts)
                w = pxmax - pxmin
                d = pymax - pymin
                protrude = max(shoe_xmin - pxmin, pxmax - shoe_xmax, shoe_ymin - pymin, pymax - shoe_ymax)
                if w > shoe_w * 1.15 or d > shoe_d * 1.18 or protrude > 0.022 * h_r:
                    cut_z = hi + 0.001 * h_r
        if cut_z is not None:
            bm = bmesh.new()
            bm.from_mesh(obj.data)
            bmesh.ops.bisect_plane(
                bm,
                geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
                plane_co=(0.0, 0.0, cut_z),
                plane_no=(0.0, 0.0, 1.0),
                clear_inner=True,
                clear_outer=False,
            )
            boundary_edges = [e for e in bm.edges if e.is_boundary]
            if boundary_edges:
                bmesh.ops.holes_fill(bm, edges=boundary_edges, sides=0)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
            bm.to_mesh(obj.data)
            bm.free()
            obj.data.update()
            print(f"  [{char_name}] sliced bottom shadow disc/tab at z={cut_z:.4f}")

    # Rotate 180 deg around Z mathematically: front (-Y) -> +Y (glTF -Z), ground Z=0, center X/Y=0, scale to target_h
    zs = [v.co.z for v in obj.data.vertices]
    xs = [-v.co.x for v in obj.data.vertices]
    ys = [-v.co.y for v in obj.data.vertices]
    cur_h = max(zs) - min(zs)
    assert cur_h > 0.05, f"Degenerate height for {char_name}: {cur_h}"
    scale = target_h / cur_h
    cx = (min(xs) + max(xs)) * 0.5
    cy = (min(ys) + max(ys)) * 0.5
    cz = min(zs)
    for v in obj.data.vertices:
        v.co.x = (-v.co.x - cx) * scale
        v.co.y = (-v.co.y - cy) * scale
        v.co.z = (v.co.z - cz) * scale
    obj.data.update()

    # Weld before collapsing. Give the head, fingers and sole a higher cost.
    protect = obj.vertex_groups.new(name="anatomy")
    for v in obj.data.vertices:
        x, y, z = v.co / target_h
        weight = 1 if z > .79 or (idx==1 and z > .55 and abs(x)<.085 and y>.035) else .38 if z < .065 or abs(x) > .14 else 0
        if weight: protect.add([v.index], weight, 'REPLACE')
    bpy.context.view_layer.objects.active = obj
    mod = obj.modifiers.new(name="KeepFace", type='DECIMATE')
    mod.vertex_group = protect.name
    mod.invert_vertex_group = True
    mod.vertex_group_factor = 1.8
    mod.ratio = min(1., (2350 if idx in (1,13) else 1620) / len(obj.data.polygons))
    bpy.ops.object.modifier_apply(modifier=mod.name)
    floor = min(v.co.z for v in obj.data.vertices)
    for v in obj.data.vertices: v.co.z -= floor
    obj.data.update()

    # Smooth shading for clean organic silhouettes
    for p in obj.data.polygons:
        p.use_smooth = True

    # Optimize material & compress BaseColor texture to 768x768 JPEG
    for mat in obj.data.materials:
        if not mat:
            continue
        mat.name = f"MAT_{char_name}"
        if mat.use_nodes and mat.node_tree:
            bsdf = None
            for node in mat.node_tree.nodes:
                if node.type == 'BSDF_PRINCIPLED':
                    bsdf = node
                elif node.type == 'TEX_IMAGE' and node.image:
                    img = node.image
                    img.name = f"TEX_{char_name}"
                    if img.size[0] > 768 or img.size[1] > 768:
                        img.scale(768, 768)
                    img.pack()
            if bsdf:
                if "Roughness" in bsdf.inputs:
                    bsdf.inputs["Roughness"].default_value = 0.84
                if "Metallic" in bsdf.inputs:
                    bsdf.inputs["Metallic"].default_value = 0.0
                if "Specular IOR Level" in bsdf.inputs:
                    bsdf.inputs["Specular IOR Level"].default_value = 0.22

    tris = sum(len(p.vertices) - 2 for p in obj.data.polygons)
    print(f"[{idx+1}/14] {char_name}: h={target_h:.2f}m, tris={tris}")
    imported_objs.append(obj)

bpy.ops.import_scene.gltf(filepath=ORIGINAL)
poses = [ob for ob in bpy.context.scene.objects if ob.name.startswith("CHAR_POSE_") and ob.type == "MESH"]
assert len(poses) == 3
imported_objs.extend(poses)
# Export single combined Draco GLB (all characters at origin 0,0,0 -> used as InstancedMesh templates)
bpy.ops.object.select_all(action='DESELECT')
for o in imported_objs:
    o.select_set(True)

bpy.ops.export_scene.gltf(
    filepath=OUT_GLB,
    use_selection=True,
    export_format='GLB',
    export_yup=True,
    export_apply=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
    export_draco_position_quantization=14,
    export_draco_normal_quantization=10,
    export_draco_texcoord_quantization=12,
    export_image_format='JPEG',
    export_jpeg_quality=86,
)
print(f"EXPORTED_GLB: {OUT_GLB} bytes={os.path.getsize(OUT_GLB)}")

