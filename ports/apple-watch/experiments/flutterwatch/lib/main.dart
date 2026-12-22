import 'dart:async';
import 'dart:ui' show FontFeature;

import 'package:flutter/material.dart';
import 'package:flutter_watchos/flutter_watchos.dart';

void main() {
  runApp(const SameSpeedWatchApp());
}

class SameSpeedWatchApp extends StatelessWidget {
  const SameSpeedWatchApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      debugShowCheckedModeBanner: false,
      home: GameScreen(),
    );
  }
}

enum RunState { ready, running, crashed, finished }

class GameScreen extends StatefulWidget {
  const GameScreen({super.key});

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  // Green comment: playerX is normalized from -1 (left) to +1 (right).
  double _playerX = 0;
  double _progress = 0;
  RunState _state = RunState.ready;
  Timer? _gameTimer;
  StreamSubscription<dynamic>? _crownSubscription;

  static const _obstacles = <(double, double)>[
    (-0.65, 0.22),
    (0.55, 0.43),
    (-0.10, 0.68),
    (0.72, 0.84),
  ];

  @override
  void initState() {
    super.initState();

    // Purple tip: raw Crown mode sends rotation deltas directly to the game.
    _crownSubscription = WatchCrown.instance.rotations.listen((rotation) {
      if (_state != RunState.running) return;
      setState(() {
        _playerX = (_playerX + rotation.delta * 0.08).clamp(-0.92, 0.92).toDouble();
        _checkCollision();
      });
    });
  }

  void _startGame() {
    _gameTimer?.cancel();
    setState(() {
      _playerX = 0;
      _progress = 0;
      _state = RunState.running;
    });

    // Green comment: the game advances at a fixed rate, independent of Crown input.
    _gameTimer = Timer.periodic(const Duration(milliseconds: 33), (_) {
      if (!mounted || _state != RunState.running) return;
      setState(() {
        _progress = (_progress + 0.0035).clamp(0.0, 1.0).toDouble();
        _checkCollision();
        if (_progress >= 1 && _state == RunState.running) {
          _state = RunState.finished;
          _gameTimer?.cancel();
        }
      });
    });
  }

  void _checkCollision() {
    final hit = _obstacles.any((obstacle) {
      final closeInTime = (_progress - obstacle.$2).abs() < 0.018;
      final closeInLane = (_playerX - obstacle.$1).abs() < 0.28;
      return closeInTime && closeInLane;
    });

    if (hit) {
      _state = RunState.crashed;
      _gameTimer?.cancel();
    }
  }

  @override
  void dispose() {
    _gameTimer?.cancel();
    _crownSubscription?.cancel();
    super.dispose();
  }

  String get _headline => switch (_state) {
        RunState.ready => 'READY?',
        RunState.running => 'TURN CROWN',
        RunState.crashed => 'CRASH!',
        RunState.finished => 'FINISH!',
      };

  String get _subhead => switch (_state) {
        RunState.ready => 'Crown steers. Tap to start.',
        RunState.running => 'Steer around the blocks',
        RunState.crashed => 'You hit an obstacle.',
        RunState.finished => 'Course complete.',
      };

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(8),
          child: Column(
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'SAME SPEED',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 9,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1.2,
                    ),
                  ),
                  Text(
                    '${(_progress * 100).round()}%',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 10,
                      fontFeatures: [FontFeature.tabularFigures()],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Expanded(
                child: CustomPaint(
                  painter: TrackPainter(
                    playerX: _playerX,
                    progress: _progress,
                    obstacles: _obstacles,
                  ),
                  child: const SizedBox.expand(),
                ),
              ),
              const SizedBox(height: 4),
              Text(
                _headline,
                style: const TextStyle(
                  color: Colors.greenAccent,
                  fontWeight: FontWeight.bold,
                  fontSize: 12,
                ),
              ),
              Text(
                _subhead,
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.white70, fontSize: 9),
              ),
              if (_state != RunState.running) ...[
                const SizedBox(height: 5),
                SizedBox(
                  height: 28,
                  child: FilledButton(
                    onPressed: _startGame,
                    style: FilledButton.styleFrom(
                      backgroundColor: Colors.green,
                      foregroundColor: Colors.black,
                      padding: const EdgeInsets.symmetric(horizontal: 18),
                    ),
                    child: Text(
                      _state == RunState.ready ? 'START' : 'PLAY AGAIN',
                      style: const TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class TrackPainter extends CustomPainter {
  const TrackPainter({
    required this.playerX,
    required this.progress,
    required this.obstacles,
  });

  final double playerX;
  final double progress;
  final List<(double, double)> obstacles;

  @override
  void paint(Canvas canvas, Size size) {
    final track = Rect.fromLTWH(
      size.width * 0.12,
      0,
      size.width * 0.76,
      size.height,
    );
    final trackPaint = Paint()..color = const Color(0xFF202020);
    canvas.drawRRect(
      RRect.fromRectAndRadius(track, const Radius.circular(12)),
      trackPaint,
    );

    final lanePaint = Paint()
      ..color = Colors.white24
      ..strokeWidth = 1;
    for (final fraction in [0.34, 0.66]) {
      final x = track.left + track.width * fraction;
      double y = 0;
      while (y < track.height) {
        canvas.drawLine(
          Offset(x, y),
          Offset(x, (y + 5).clamp(0.0, track.height).toDouble()),
          lanePaint,
        );
        y += 10;
      }
    }

    final obstaclePaint = Paint()..color = Colors.redAccent;
    for (final obstacle in obstacles) {
      final distance = obstacle.$2 - progress;
      if (distance > -0.05 && distance < 0.85) {
        final x = track.center.dx + obstacle.$1 * track.width * 0.38;
        final y = track.bottom - distance * track.height;
        canvas.drawRRect(
          RRect.fromRectAndRadius(
            Rect.fromCenter(center: Offset(x, y), width: 12, height: 12),
            const Radius.circular(3),
          ),
          obstaclePaint,
        );
      }
    }

    final boxX = track.center.dx + playerX * track.width * 0.38;
    final playerRect = Rect.fromCenter(
      center: Offset(boxX, track.bottom * 0.78),
      width: 16,
      height: 16,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(playerRect, const Radius.circular(4)),
      Paint()..color = Colors.greenAccent,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(playerRect, const Radius.circular(4)),
      Paint()
        ..color = Colors.white70
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1,
    );
  }

  @override
  bool shouldRepaint(covariant TrackPainter oldDelegate) {
    return playerX != oldDelegate.playerX ||
        progress != oldDelegate.progress;
  }
}
