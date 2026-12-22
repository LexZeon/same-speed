extends RefCounted
## 🟢 HOW IT WORKS: The runner owns movement and collisions only. Drawing stays in main.gd.
## 🔴 DEBUG: Keep SPEED constant. The original game's central rule is that only the world presentation changes.

const SPEED := 10.0
const FIXED_DT := 1.0 / 120.0
const JUMP_HEIGHT := 2.2
const JUMP_TIME := 0.42
const GRAVITY := 8.0 * JUMP_HEIGHT / (JUMP_TIME * JUMP_TIME)
const JUMP_VELOCITY := 4.0 * JUMP_HEIGHT / JUMP_TIME
const PLAYER_HALF_WIDTH := 0.42
const PLAYER_HEIGHT := 1.0
const LANDING_TOLERANCE := 0.3
const SPIKE_MARGIN := 0.06
const PAD_JUMP_HEIGHT := 4.0
const FALL_DEATH_LIMIT := -0.4
const BUFFER_STEPS := 10
const COYOTE_STEPS := 4

var x := 0.0
var y := 0.0
var velocity_y := 0.0
var grounded := true
var dead := false
var finished := false
var jump_buffer := 0
var coyote_steps := 0
var last_event := ""

func reset(start_x: float = 0.0) -> void:
	x = start_x
	y = 0.0
	velocity_y = 0.0
	grounded = true
	dead = false
	finished = false
	jump_buffer = 0
	coyote_steps = 0
	last_event = ""

func step(course: Dictionary, hold_jump: bool, pressed_jump: bool) -> void:
	# 🟢 HOW IT WORKS: Each call advances exactly one 120 Hz simulation step.
	# Keep this function independent of rendering so FPS cannot change game speed.
	if dead or finished:
		return

	last_event = ""
	x += SPEED * FIXED_DT
	if pressed_jump:
		jump_buffer = BUFFER_STEPS
	elif jump_buffer > 0:
		jump_buffer -= 1

	var column := int(floor(x))
	if grounded and course["pads"].has(column):
		velocity_y = sqrt(2.0 * GRAVITY * PAD_JUMP_HEIGHT)
		grounded = false
		jump_buffer = 0
		last_event = "pad"
	elif (hold_jump or jump_buffer > 0) and (grounded or coyote_steps > 0):
		velocity_y = JUMP_VELOCITY
		grounded = false
		coyote_steps = 0
		jump_buffer = 0
		last_event = "jump"

	var previous_y := y
	if not grounded:
		y += velocity_y * FIXED_DT - GRAVITY * FIXED_DT * FIXED_DT * 0.5
		velocity_y -= GRAVITY * FIXED_DT

	var left_col := int(floor(x - PLAYER_HALF_WIDTH + 0.00001))
	var right_col := int(floor(x + PLAYER_HALF_WIDTH - 0.00001))
	var landed := false

	for col in range(left_col, right_col + 1):
		if col < 0 or col >= course["solid"].size():
			continue
		for platform in course["solid"][col]:
			var bottom: float = platform.x
			var top: float = platform.y
			if y >= top or y + PLAYER_HEIGHT <= bottom:
				continue
			if velocity_y <= 0.0 and previous_y >= top - LANDING_TOLERANCE:
				y = top
				velocity_y = 0.0
				grounded = true
				landed = true
			elif velocity_y > 0.0 and y + PLAYER_HEIGHT - bottom < LANDING_TOLERANCE:
				y = bottom - 1.0
				velocity_y = 0.0
			else:
				dead = true
				last_event = "crash"
				return

	if not landed and grounded:
		var supported := false
		for col in range(left_col, right_col + 1):
			if col >= 0 and col < course["solid"].size():
				for platform in course["solid"][col]:
					if abs(platform.y - y) < 0.001:
						supported = true
		if not supported:
			grounded = false
			coyote_steps = COYOTE_STEPS
	elif not grounded and coyote_steps > 0:
		coyote_steps -= 1

	if y < FALL_DEATH_LIMIT:
		dead = true
		last_event = "crash"
		return

	for col in range(left_col, right_col + 1):
		if col < 0 or col >= course["spikes"].size():
			continue
		for spike in course["spikes"][col]:
			var low: float = spike.x
			var high: float = spike.y
			if x + PLAYER_HALF_WIDTH > float(col) + 0.32 and x - PLAYER_HALF_WIDTH < float(col) + 0.68:
				if y + SPIKE_MARGIN < high and y + PLAYER_HEIGHT - SPIKE_MARGIN > low:
					dead = true
					last_event = "crash"
					return

	if x >= course["finish"]:
		finished = true
		last_event = "finish"
