extends Node2D
## Same Speed Vita — first native Godot implementation.
## 🟢 HOW IT WORKS: A fixed 120 Hz simulation feeds a lightweight 2D GXM-friendly drawing pass.
## 🟣 BEGINNER TIP: Start with the course data and runner script when changing gameplay.
## 🔴 DEBUG: The render frame rate never changes movement speed.

const CourseData = preload("res://scripts/course_data.gd")
const RunnerScript = preload("res://scripts/runner.gd")

const SCREEN_W := 960.0
const SCREEN_H := 544.0
const TILE := 42.0
const PLAYER_SCREEN_X := 230.0
const FLOOR_SCREEN_Y := 405.0

# ── Course and simulation state ─────────────────────────────────────────────
var course: Dictionary = {}
var runner = RunnerScript.new()
var mode := "menu"
# ── Menu and settings state ─────────────────────────────────────────────────
var menu_items := ["START TO FINISH", "PRACTICE", "SETTINGS"]
var menu_index := 0
var settings_items := ["STEADY CAMERA: ON", "FPS COUNTER: OFF", "3D VIEW: OFF", "BACK"]
var settings_index := 0
var analog_x_engaged := false
var analog_y_engaged := false
var practice_mode := false
var practice_section_index := 0
var steady_camera := true
var show_fps := false
var use_3d_view := false
# ── Fixed-step timing and input state ───────────────────────────────────────
var jump_held := false
var jump_pressed := false
var accumulator := 0.0
var elapsed := 0.0
var attempt := 1
var best_percent := 0
var message_timer := 0.0
var message := ""
var course_sections: Array = []
var world_length := 0.0
var checkpoint_x := 0.0
var checkpoint_reached := false
var paused_from := "run"
var fps_value := 0
var fps_clock := 0.0
var fps_frames := 0

const INK := Color(0.035, 0.035, 0.04)
const PAPER := Color(0.91, 0.91, 0.88)
const MID := Color(0.48, 0.49, 0.48)
const ACCENT := Color(0.63, 0.95, 0.58)

func _ready() -> void:
	_compile_course()
	_load_best()
	set_process(true)
	queue_redraw()

func _compile_course() -> void:
	course_sections = CourseData.get_sections()
	course = {"solid": [], "spikes": [], "pads": [], "sections": [], "finish": 0.0}
	var world_x := 0
	for section in course_sections:
		var rows: Array = section["map"]
		var clean_rows: Array[String] = []
		for row in rows:
			clean_rows.append(String(row).replace("|", ""))
		var width := clean_rows[0].length()
		var floor_row := clean_rows.size() - 1
		course["sections"].append({
			"name": section["name"],
			"start": world_x,
			"end": world_x + width,
			"view": section.get("view", "side"),
			"dark": section.get("dark", false)
		})
		for local_x in range(width):
			var world_col := world_x + local_x
			var solids: Array[Vector2] = []
			var spikes: Array[Vector3] = []
			if clean_rows[floor_row].substr(local_x, 1) == "=":
				solids.append(Vector2(-99.0, 0.0))
			for height in range(floor_row):
				var symbol := clean_rows[floor_row - 1 - height].substr(local_x, 1)
				if symbol == "#":
					solids.append(Vector2(float(height), float(height + 1)))
				elif symbol == "^":
					spikes.append(Vector3(float(height), float(height + 1), 1.0))
				elif symbol == "v":
					spikes.append(Vector3(float(height) + 0.38, float(height) + 1.0, -1.0))
				elif symbol == "*":
					course["pads"].append(world_col)
			course["solid"].append(solids)
			course["spikes"].append(spikes)
		if section.get("finish", false):
			course["finish"] = float(world_x + 4)
		world_x += width
	world_length = float(world_x)
	if course["finish"] <= 0.0:
		course["finish"] = world_length - 8.0
	checkpoint_x = course["finish"] * 0.5
	runner.reset()

func _load_best() -> void:
	var file := ConfigFile.new()
	if file.load("user://same_speed_vita.cfg") == OK:
		best_percent = int(file.get_value("progress", "best", 0))

func _save_best() -> void:
	var file := ConfigFile.new()
	file.set_value("progress", "best", best_percent)
	file.save("user://same_speed_vita.cfg")

func _process(delta: float) -> void:
	var safe_delta: float = minf(delta, 0.1)
	elapsed += safe_delta
	fps_clock += delta
	fps_frames += 1
	if fps_clock >= 0.5:
		fps_value = int(round(float(fps_frames) / fps_clock))
		fps_clock = 0.0
		fps_frames = 0

	if mode == "run":
		accumulator += safe_delta
		while accumulator >= RunnerScript.FIXED_DT:
			runner.step(course, jump_held, jump_pressed)
			jump_pressed = false
			accumulator -= RunnerScript.FIXED_DT
			if not practice_mode and not checkpoint_reached and runner.x >= checkpoint_x and not runner.dead:
				checkpoint_reached = true
				message = "CHECKPOINT REACHED"
				message_timer = 1.5
			_handle_runner_event()
	else:
		accumulator = 0.0

	if message_timer > 0.0:
		message_timer -= safe_delta
	queue_redraw()

func _handle_runner_event() -> void:
	if runner.last_event == "crash":
		attempt += 1
		var percent := int(clamp(runner.x / max(course["finish"], 1.0), 0.0, 1.0) * 100.0)
		if percent > best_percent:
			best_percent = percent
			_save_best()
		message = "CRASH  —  TRY %02d" % attempt
		message_timer = 1.0
		var restart_at := checkpoint_x if checkpoint_reached and not practice_mode else 0.0
		runner.reset(restart_at)
		jump_held = false
	elif runner.last_event == "finish":
		mode = "finished"
		best_percent = 100
		_save_best()
		message = "FINISH"
		message_timer = 2.0

func _start_run(is_practice: bool) -> void:
	practice_mode = is_practice
	checkpoint_reached = false
	attempt = 1
	var start_at := 0.0
	if is_practice and practice_section_index >= 0 and practice_section_index < course["sections"].size():
		start_at = float(course["sections"][practice_section_index]["start"])
	runner.reset(start_at)
	mode = "run"
	message = "PRACTICE MODE" if is_practice else "START TO FINISH"
	message_timer = 1.2
	jump_held = false
	jump_pressed = false
	accumulator = 0.0

func _input(event: InputEvent) -> void:
	if event is InputEventKey:
		if event.pressed and not event.echo:
			if event.keycode == KEY_ESCAPE:
				_back()
			elif mode == "paused" and (event.keycode == KEY_P or event.keycode == KEY_ENTER or event.keycode == KEY_SPACE):
				_pause()
			elif mode == "menu" or mode == "settings":
				if mode == "menu" and menu_index == 1 and event.keycode == KEY_LEFT:
					practice_section_index = posmod(practice_section_index - 1, course["sections"].size())
				elif mode == "menu" and menu_index == 1 and event.keycode == KEY_RIGHT:
					practice_section_index = posmod(practice_section_index + 1, course["sections"].size())
				elif event.keycode == KEY_UP:
					_move_menu(-1)
				elif event.keycode == KEY_DOWN:
					_move_menu(1)
				elif event.keycode == KEY_ENTER or event.keycode == KEY_SPACE:
					_select_menu()
			elif mode == "run":
				if event.keycode == KEY_SPACE or event.keycode == KEY_UP or event.keycode == KEY_W:
					jump_pressed = true
					jump_held = true
				elif event.keycode == KEY_P:
					_pause()
		elif not event.pressed:
			if event.keycode == KEY_SPACE or event.keycode == KEY_UP or event.keycode == KEY_W:
				jump_held = false

	elif event is InputEventJoypadButton:
		if event.pressed:
			if mode == "menu" and menu_index == 1 and event.button_index == JOY_BUTTON_DPAD_LEFT:
				practice_section_index = posmod(practice_section_index - 1, course["sections"].size())
			elif mode == "menu" and menu_index == 1 and event.button_index == JOY_BUTTON_DPAD_RIGHT:
				practice_section_index = posmod(practice_section_index + 1, course["sections"].size())
			elif event.button_index == JOY_BUTTON_DPAD_UP:
				_move_menu(-1)
			elif event.button_index == JOY_BUTTON_DPAD_DOWN:
				_move_menu(1)
			elif event.button_index == JOY_BUTTON_A:
				if mode == "run":
					jump_pressed = true
					jump_held = true
				elif mode == "paused":
					_pause()
				else:
					_select_menu()
			elif event.button_index == JOY_BUTTON_B:
				_back()
			elif event.button_index == JOY_BUTTON_START and (mode == "run" or mode == "paused"):
				_pause()
		elif event.button_index == JOY_BUTTON_A:
			jump_held = false

	elif event is InputEventJoypadMotion:
		# 🟢 One navigation step per stick tilt; release to neutral before repeating.
		if absf(event.axis_value) < 0.35:
			if event.axis == JOY_AXIS_LEFT_X:
				analog_x_engaged = false
			elif event.axis == JOY_AXIS_LEFT_Y:
				analog_y_engaged = false
		elif event.axis == JOY_AXIS_LEFT_X and absf(event.axis_value) >= 0.6 and not analog_x_engaged:
			analog_x_engaged = true
			if mode == "menu" and menu_index == 1:
				practice_section_index = posmod(practice_section_index + (1 if event.axis_value > 0.0 else -1), course["sections"].size())
		elif event.axis == JOY_AXIS_LEFT_Y and absf(event.axis_value) >= 0.6 and not analog_y_engaged:
			analog_y_engaged = true
			_move_menu(1 if event.axis_value > 0.0 else -1)

	elif event is InputEventScreenTouch:
		if event.pressed:
			if mode == "run":
				jump_pressed = true
				jump_held = true
			elif mode == "paused":
				_pause()
			elif mode == "menu":
				var tap_y: float = event.position.y
				if tap_y > 280.0 and tap_y < 480.0:
					menu_index = int(clamp(floor((tap_y - 290.0) / 62.0), 0.0, 2.0))
					_select_menu()
				elif tap_y < 220.0:
					_start_run(false)
			elif mode == "settings":
				if event.position.y > 430.0:
					mode = "menu"
				else:
					settings_index = int(clamp(floor((event.position.y - 196.0) / 72.0), 0.0, float(settings_items.size() - 1)))
					_select_menu()
		else:
			jump_held = false

func _move_menu(direction: int) -> void:
	if mode == "menu":
		menu_index = posmod(menu_index + direction, menu_items.size())
	elif mode == "settings":
		settings_index = posmod(settings_index + direction, settings_items.size())
	queue_redraw()

func _select_menu() -> void:
	if mode == "menu":
		match menu_index:
			0:
				_start_run(false)
			1:
				_start_run(true)
			2:
				mode = "settings"
	elif mode == "settings":
		match settings_index:
			0:
				steady_camera = not steady_camera
				settings_items[0] = "STEADY CAMERA: " + ("ON" if steady_camera else "OFF")
			1:
				show_fps = not show_fps
				settings_items[1] = "FPS COUNTER: " + ("ON" if show_fps else "OFF")
			2:
				use_3d_view = not use_3d_view
				settings_items[2] = "3D VIEW: " + ("ON" if use_3d_view else "OFF")
			3:
				mode = "menu"
	queue_redraw()

func _pause() -> void:
	if mode == "run":
		paused_from = mode
		mode = "paused"
	elif mode == "paused":
		mode = paused_from
	queue_redraw()

func _back() -> void:
	if mode == "run":
		_pause()
	elif mode == "paused" or mode == "settings" or mode == "finished":
		mode = "menu"
	else:
		mode = "menu"
	jump_held = false
	queue_redraw()

func _current_section() -> Dictionary:
	for section in course["sections"]:
		if runner.x >= section["start"] and runner.x < section["end"]:
			return section
	return course["sections"].back()

func _draw() -> void:
	var section := _current_section()
	var dark := bool(section.get("dark", false))
	var bg := INK if dark else PAPER
	var fg := PAPER if dark else INK
	var soft := Color(0.34, 0.35, 0.36) if dark else Color(0.68, 0.69, 0.67)
	if not use_3d_view or mode == "menu" or mode == "settings":
		draw_rect(Rect2(Vector2.ZERO, Vector2(SCREEN_W, SCREEN_H)), bg)
	if mode == "menu":
		_draw_menu(fg, soft)
	elif mode == "settings":
		_draw_settings(fg, soft)
	else:
		_draw_game(fg, soft, dark)
		if mode == "paused":
			_draw_overlay("PAUSED", "START / CROSS TO RESUME     CIRCLE TO MENU", fg, bg)
		elif mode == "finished":
			_draw_overlay("YOU MADE IT", "THE BOX NEVER SPEEDS UP.", fg, bg)

func _draw_menu(fg: Color, soft: Color) -> void:
	draw_string(ThemeDB.fallback_font, Vector2(58, 82), "SAME SPEED", HORIZONTAL_ALIGNMENT_LEFT, -1, 58, fg)
	draw_string(ThemeDB.fallback_font, Vector2(62, 119), "PLAYSTATION VITA EDITION", HORIZONTAL_ALIGNMENT_LEFT, -1, 19, soft)
	draw_line(Vector2(60, 150), Vector2(900, 150), soft, 2.0)
	_draw_box(Vector2(430, 205), 42.0, fg)
	draw_string(ThemeDB.fallback_font, Vector2(62, 245), "EVERYTHING LOOKS FASTER.", HORIZONTAL_ALIGNMENT_LEFT, -1, 25, fg)
	draw_string(ThemeDB.fallback_font, Vector2(62, 278), "THE BOX NEVER SPEEDS UP.", HORIZONTAL_ALIGNMENT_LEFT, -1, 25, fg)
	for i in range(menu_items.size()):
		var y := 342.0 + float(i) * 58.0
		var selected := i == menu_index
		if selected:
			draw_rect(Rect2(60, y - 32, 540, 46), fg)
		var label: String = menu_items[i]
		if i == 1:
			label = "PRACTICE  —  SECTION %02d" % (practice_section_index + 1)
		draw_string(ThemeDB.fallback_font, Vector2(82, y), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 23, bg_color(fg) if selected else fg)
	if menu_index == 1:
		draw_string(ThemeDB.fallback_font, Vector2(625, 370), "LEFT / RIGHT TO CHOOSE", HORIZONTAL_ALIGNMENT_LEFT, -1, 15, soft)
	draw_string(ThemeDB.fallback_font, Vector2(62, 520), "D-PAD / LEFT STICK  SELECT     CROSS  CONFIRM", HORIZONTAL_ALIGNMENT_LEFT, -1, 15, soft)
	draw_string(ThemeDB.fallback_font, Vector2(730, 520), "BEST  %d%%" % best_percent, HORIZONTAL_ALIGNMENT_LEFT, -1, 16, fg)

func _draw_settings(fg: Color, soft: Color) -> void:
	draw_string(ThemeDB.fallback_font, Vector2(60, 86), "SETTINGS", HORIZONTAL_ALIGNMENT_LEFT, -1, 44, fg)
	draw_string(ThemeDB.fallback_font, Vector2(60, 125), "COMFORT AND PERFORMANCE", HORIZONTAL_ALIGNMENT_LEFT, -1, 18, soft)
	for i in range(settings_items.size()):
		var y := 230.0 + float(i) * 72.0
		var selected := i == settings_index
		if selected:
			draw_rect(Rect2(60, y - 34, 570, 50), fg)
		draw_string(ThemeDB.fallback_font, Vector2(82, y), settings_items[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 22, bg_color(fg) if selected else fg)
	draw_string(ThemeDB.fallback_font, Vector2(60, 510), "CIRCLE / ESC  BACK", HORIZONTAL_ALIGNMENT_LEFT, -1, 16, soft)

func _draw_game(fg: Color, soft: Color, dark: bool) -> void:
	if not use_3d_view:
		var camera_x: float = runner.x - PLAYER_SCREEN_X / TILE
		var start_col := int(floor(camera_x)) - 1
		var end_col := int(ceil(camera_x + SCREEN_W / TILE)) + 1
		var view_name := String(_current_section().get("view", "side"))
		var floor_y := FLOOR_SCREEN_Y
		# 🟢 HOW IT WORKS: Vita camera presets become restrained 2D framing changes first.
		# The full 3D camera language remains a later GXM experiment.
		match view_name:
			"low":
				floor_y = 388.0
			"high":
				floor_y = 420.0
			"chase":
				floor_y = 398.0
			_:
				floor_y = FLOOR_SCREEN_Y
		if not steady_camera:
			floor_y += sin(elapsed * 5.0) * 3.0
		var checkpoint_screen_x: float = (checkpoint_x - camera_x) * TILE
		if not practice_mode and not checkpoint_reached and checkpoint_screen_x >= 0.0 and checkpoint_screen_x <= SCREEN_W:
			draw_line(Vector2(checkpoint_screen_x, 150), Vector2(checkpoint_screen_x, floor_y + 8.0), ACCENT, 2.0)
		var finish_screen_x: float = (float(course["finish"]) - camera_x) * TILE
		if finish_screen_x >= 0.0 and finish_screen_x <= SCREEN_W:
			draw_line(Vector2(finish_screen_x, 120), Vector2(finish_screen_x, floor_y + 8.0), fg, 3.0)
		for col in range(max(0, start_col), min(course["solid"].size(), end_col)):
			var screen_x: float = (float(col) - camera_x) * TILE
			for platform in course["solid"][col]:
				if platform.x < -50.0:
					draw_rect(Rect2(screen_x, floor_y, TILE + 1, 9), fg)
				else:
					var top_y: float = floor_y - platform.y * TILE
					var block_height: float = (platform.y - platform.x) * TILE
					draw_rect(Rect2(screen_x, top_y, TILE + 1, block_height), fg)
			for spike in course["spikes"][col]:
				var spike_x: float = screen_x + TILE * 0.5
				var low_y: float = floor_y - spike.x * TILE
				var high_y: float = floor_y - spike.y * TILE
				var tip_y: float = high_y if spike.z > 0.0 else low_y
				var base_y: float = low_y if spike.z > 0.0 else high_y
				var points := PackedVector2Array([Vector2(spike_x - 16, base_y), Vector2(spike_x, tip_y), Vector2(spike_x + 16, base_y)])
				draw_colored_polygon(points, fg)
				draw_polyline(PackedVector2Array([points[0], points[1], points[2]]), bg_color(fg), 1.0)
	
		var player_y: float = floor_y - (runner.y + 0.5) * TILE
		_draw_box(Vector2(PLAYER_SCREEN_X, player_y), TILE * 0.78, fg)
		# 🟢 HOW IT WORKS: The antenna is a single thin stem and a small square tip, matching the original box design.
		draw_line(Vector2(PLAYER_SCREEN_X, player_y - TILE * 0.38), Vector2(PLAYER_SCREEN_X + 5, player_y - TILE * 0.78), fg, 2.0)
		draw_circle(Vector2(PLAYER_SCREEN_X + 5, player_y - TILE * 0.78), 3.0, fg)
	
	draw_string(ThemeDB.fallback_font, Vector2(32, 42), "SAME SPEED  /  " + String(section_name_at(runner.x)), HORIZONTAL_ALIGNMENT_LEFT, -1, 18, fg)
	draw_string(ThemeDB.fallback_font, Vector2(32, 72), "10 BLOCKS PER SECOND", HORIZONTAL_ALIGNMENT_LEFT, -1, 14, soft)
	var percent := int(clamp(runner.x / max(course["finish"], 1.0), 0.0, 1.0) * 100.0)
	draw_rect(Rect2(680, 34, 240, 8), soft)
	draw_rect(Rect2(680, 34, 240.0 * float(percent) / 100.0, 8), fg)
	draw_string(ThemeDB.fallback_font, Vector2(680, 66), "%d%%   TRY %02d" % [percent, attempt], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, fg)
	if show_fps:
		draw_string(ThemeDB.fallback_font, Vector2(820, 505), "%d FPS" % fps_value, HORIZONTAL_ALIGNMENT_LEFT, -1, 16, fg)
	if message_timer > 0.0:
		draw_string(ThemeDB.fallback_font, Vector2(360, 145), message, HORIZONTAL_ALIGNMENT_CENTER, -1, 24, ACCENT if dark else INK)
	if mode == "run":
		draw_string(ThemeDB.fallback_font, Vector2(32, 510), "CROSS / SPACE / TOUCH  JUMP     START / ESC  PAUSE", HORIZONTAL_ALIGNMENT_LEFT, -1, 15, soft)

func _draw_overlay(title: String, subtitle: String, fg: Color, bg: Color) -> void:
	draw_rect(Rect2(190, 180, 580, 170), bg)
	draw_rect(Rect2(190, 180, 580, 170), fg, false, 2.0)
	draw_string(ThemeDB.fallback_font, Vector2(480, 245), title, HORIZONTAL_ALIGNMENT_CENTER, -1, 38, fg)
	draw_string(ThemeDB.fallback_font, Vector2(480, 295), subtitle, HORIZONTAL_ALIGNMENT_CENTER, -1, 16, fg)

func _draw_box(center: Vector2, size: float, color: Color) -> void:
	var rect := Rect2(center - Vector2(size * 0.5, size * 0.5), Vector2(size, size))
	draw_rect(rect, color, false, 3.0)
	draw_line(rect.position + Vector2(5, 5), rect.position + Vector2(size - 5, size - 5), color, 1.0)

func section_name_at(world_x: float) -> String:
	for section in course["sections"]:
		if world_x >= section["start"] and world_x < section["end"]:
			return section["name"]
	return "FINISH"

func bg_color(color: Color) -> Color:
	return INK if color == PAPER else PAPER
