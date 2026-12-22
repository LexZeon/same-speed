extends SceneTree
## Same Speed Vita — automated gameplay and course-data audit.
##
## 🟢 HOW IT WORKS: These checks run without a Vita by exercising the same
## runner script used by the game. They catch logic regressions before export.
## 🟣 BEGINNER TIP: Add a focused test here whenever a gameplay rule changes.
## 🔴 LIMIT: A passing headless test does not validate Vita input, GXM, or FPS.

const CourseData = preload("res://scripts/course_data.gd")
const RunnerScript = preload("res://scripts/runner.gd")

func _initialize() -> void:
	if not _audit_course_data():
		return
	if not _audit_constant_speed():
		return
	if not _audit_jump():
		return
	if not _audit_landing():
		return
	if not _audit_spike_collision():
		return
	if not _audit_block_collision():
		return
	if not _audit_gap_fall():
		return
	if not _audit_jump_pad():
		return
	if not _audit_finish():
		return

	print("PASS: all Vita course and runner audits")
	quit(0)


func _audit_course_data() -> bool:
	var sections: Array = CourseData.get_sections()
	if sections.size() < 18:
		return _fail("Expected the original 18 course sections.")

	var finish_sections := 0
	for section in sections:
		var rows: Array = section.get("map", [])
		if rows.is_empty():
			return _fail("A course section has no rows: " + String(section.get("name", "unnamed")))

		var expected_width := String(rows[0]).replace("|", "").length()
		if expected_width == 0:
			return _fail("A course section has an empty row.")

		for row in rows:
			var clean_row := String(row).replace("|", "")
			if clean_row.length() != expected_width:
				return _fail("Course row widths do not match in: " + String(section["name"]))
			for character in clean_row:
				if not " =#^v*".contains(character):
					return _fail("Unknown course symbol '%s' in %s." % [character, String(section["name"])])

		if bool(section.get("finish", false)):
			finish_sections += 1

	if finish_sections != 1:
		return _fail("Course data must contain exactly one finish section.")

	print("PASS: course sections, row widths, symbols, and finish marker")
	return true


func _audit_constant_speed() -> bool:
	var runner = RunnerScript.new()
	runner.reset()
	var course := _flat_course()
	for _step in range(12):
		runner.step(course, false, false)
	if not is_equal_approx(runner.x, 1.0):
		return _fail("Runner speed is not 10 world units per second.")
	print("PASS: constant 10-unit-per-second movement")
	return true


func _audit_jump() -> bool:
	var runner = RunnerScript.new()
	runner.reset()
	runner.step(_flat_course(), true, true)
	if runner.grounded or runner.y <= 0.0 or runner.last_event != "jump":
		return _fail("Jump input did not lift the runner.")
	print("PASS: jump input")
	return true


func _audit_landing() -> bool:
	var runner = RunnerScript.new()
	runner.reset()
	var course := _flat_course()
	runner.step(course, false, true)
	for _step in range(100):
		runner.step(course, false, false)
	if not runner.grounded or not is_equal_approx(runner.y, 0.0):
		return _fail("Runner did not land safely on a flat floor.")
	print("PASS: jump arc and landing")
	return true


func _audit_spike_collision() -> bool:
	var runner = RunnerScript.new()
	runner.reset()
	var course := _flat_course()
	course["spikes"][0] = [Vector3(0.0, 1.0, 1.0)]
	runner.step(course, false, false)
	if not runner.dead or runner.last_event != "crash":
		return _fail("Spike collision did not trigger a crash.")
	print("PASS: floor spike collision")
	return true


func _audit_block_collision() -> bool:
	var runner = RunnerScript.new()
	runner.reset()
	var course := _flat_course()
	course["solid"][1] = [Vector2(0.0, 1.0)]
	for _step in range(20):
		runner.step(course, false, false)
		if runner.dead:
			break
	if not runner.dead or runner.last_event != "crash":
		return _fail("A solid block did not stop the runner.")
	print("PASS: solid block collision")
	return true


func _audit_gap_fall() -> bool:
	var runner = RunnerScript.new()
	runner.reset()
	var course := _flat_course()
	# A one-tile gap is intentionally crossable at the runner speed.
	# Use the three-tile gap width present in the real course data.
	course["solid"][1] = []
	course["solid"][2] = []
	course["solid"][3] = []
	for _step in range(100):
		runner.step(course, false, false)
		if runner.dead:
			break
	if not runner.dead or runner.last_event != "crash":
		return _fail("Runner did not fall and crash in a floor gap.")
	print("PASS: floor gap and fall recovery event")
	return true


func _audit_jump_pad() -> bool:
	var runner = RunnerScript.new()
	runner.reset()
	var course := _flat_course()
	course["pads"] = [0]
	runner.step(course, false, false)
	if runner.grounded or runner.y <= 0.0 or runner.last_event != "pad":
		return _fail("Jump pad did not launch the runner.")
	print("PASS: jump pad launch")
	return true


func _audit_finish() -> bool:
	var runner = RunnerScript.new()
	runner.reset()
	var course := _flat_course()
	course["finish"] = 0.05
	runner.step(course, false, false)
	if not runner.finished or runner.last_event != "finish":
		return _fail("Runner did not enter the finish state.")
	print("PASS: finish trigger")
	return true


func _flat_course() -> Dictionary:
	var course := {"solid": [], "spikes": [], "pads": [], "finish": 100.0}
	for _column in range(100):
		course["solid"].append([Vector2(-99.0, 0.0)])
		course["spikes"].append([])
	return course


func _fail(message: String) -> bool:
	push_error("VITA RUNNER AUDIT FAILED: " + message)
	quit(1)
	return false
