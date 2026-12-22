extends Node3D
## Experimental low-poly GXM 3D presentation.
## 🟢 HOW IT WORKS: One combined static mesh keeps draw calls down; only camera/player move.
## 🟣 BEGINNER TIP: Keep this simple and profile on a real Vita before making it the default.

var game: Node
var camera: Camera3D
var player: MeshInstance3D

func _ready() -> void:
	game = get_parent()
	camera = Camera3D.new()
	camera.current = true
	camera.fov = 58.0
	add_child(camera)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48.0, -28.0, 0.0)
	sun.light_energy = 0.9
	add_child(sun)
	_build_player()
	call_deferred("_build_course")

func _process(_delta: float) -> void:
	if game == null:
		return
	visible = bool(game.use_3d_view) and game.mode != "menu" and game.mode != "settings"
	if not visible:
		return
	var x := float(game.runner.x)
	var y := float(game.runner.y) + 0.45
	player.position = Vector3(x + 0.5, y, 0.0)
	camera.position = Vector3(x - 5.0, y + 3.2, 8.5)
	camera.look_at(Vector3(x + 4.0, y + 0.2, 0.0), Vector3.UP)

func _build_player() -> void:
	player = MeshInstance3D.new()
	var cube := BoxMesh.new()
	cube.size = Vector3(0.78, 0.78, 0.78)
	player.mesh = cube
	player.material_override = _material(Color(0.93, 0.93, 0.88))
	add_child(player)
	# 🟢 The runner keeps the original single antenna and small green bulb.
	var stem := MeshInstance3D.new()
	var stem_mesh := BoxMesh.new()
	stem_mesh.size = Vector3(0.045, 0.38, 0.045)
	stem.mesh = stem_mesh
	stem.material_override = _material(Color(0.63, 0.95, 0.58))
	stem.position = Vector3(0.18, 0.58, 0.0)
	player.add_child(stem)
	var tip := MeshInstance3D.new()
	var sphere := SphereMesh.new()
	sphere.radius = 0.075
	sphere.height = 0.15
	tip.mesh = sphere
	tip.material_override = _material(Color(0.63, 0.95, 0.58))
	tip.position = Vector3(0.18, 0.8, 0.0)
	player.add_child(tip)

func _build_course() -> void:
	if game == null or game.course.is_empty():
		return
	var surface := SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	var box := BoxMesh.new()
	for col in range(game.course.solid.size()):
		for platform in game.course.solid[col]:
			if platform.x < -50.0:
				_add_box(surface, box, Vector3(1.0, 0.18, 2.2), Vector3(float(col) + 0.5, -0.12, 0.0))
			else:
				var height := float(platform.y - platform.x)
				_add_box(surface, box, Vector3(0.94, height, 1.65), Vector3(float(col) + 0.5, float(platform.x) + height * 0.5, 0.0))
		for spike in game.course.spikes[col]:
			var height := maxf(0.25, float(spike.y - spike.x))
			_add_box(surface, box, Vector3(0.52, height, 0.7), Vector3(float(col) + 0.5, float(spike.x) + height * 0.5, 0.0))
		if col in game.course.pads:
			_add_box(surface, box, Vector3(0.72, 0.12, 1.1), Vector3(float(col) + 0.5, 0.06, 0.0))
	surface.generate_normals()
	var course_mesh := MeshInstance3D.new()
	course_mesh.mesh = surface.commit()
	course_mesh.material_override = _material(Color(0.68, 0.69, 0.67))
	add_child(course_mesh)

func _add_box(surface: SurfaceTool, source: BoxMesh, size: Vector3, position: Vector3) -> void:
	source.size = size
	surface.append_from(source, 0, Transform3D(Basis(), position))

func _material(color: Color) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 1.0
	return material
