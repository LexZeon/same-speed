extends SceneTree
## Automated checks for the native Vita runner and source course data.

const CourseData = preload("res://scripts/course_data.gd")
const RunnerScript = preload("res://scripts/runner.gd")

func _initialize() -> void:
	var sections: Array = CourseData.get_sections()
	if sections.size() < 2:
		_fail("Course data has too few sections.")
		return

	for section in sections:
		var rows: Array = section["map"]
		if rows.is_empty():
			_fail("A course section has no rows.")
			return
		var expected_width := String(rows[0]).replace("|", "").length()
		for row in rows:
			if String(row).replace("|", "").length() != expected_width:
				_fail("Course row widths do not match in section: " + String(section["name"]))
				return

	var floor_course := {
		"solid": [],
		"spikes": [],
		"pads": [],
		"finish": 100.0
	}
	for _column in range(100):
		floor_course["solid"].append([Vector2(-99.0, 0.0)])
		floor_course["spikes"].append([])

	var runner = RunnerScript.new()
	runner.reset()
	for _step in range(12):
		runner.step(floor_course, false, false)
	if not is_equal_approx(runner.x, 1.0):
		_fail("Runner speed is not 10 world units per second.")
		return

	runner.reset()
	runner.step(floor_course, true, true)
	if runner.grounded or runner.y <= 0.0:
		_fail("Jump input did not lift the runner.")
		return

	var spike_course: Dictionary = floor_course.duplicate(true)
	spike_course["spikes"][0] = [Vector3(0.0, 1.0, 1.0)]
	runner.reset()
	runner.step(spike_course, false, false)
	if not runner.dead or runner.last_event != "crash":
		_fail("Spike collision did not trigger a crash.")
		return

	print("PASS: course row widths")
	print("PASS: constant runner speed")
	print("PASS: jump input")
	print("PASS: spike collision")
	quit(0)

func _fail(message: String) -> void:
	push_error("VITA RUNNER AUDIT FAILED: " + message)
	quit(1)
