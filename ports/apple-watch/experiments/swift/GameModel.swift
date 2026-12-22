import Foundation
import SwiftUI

// MARK: - Game state

enum RunState {
    case ready
    case running
    case crashed
    case finished
}

struct TrackObstacle: Identifiable {
    let id: Int
    let lane: CGFloat
    let progress: CGFloat
}

@MainActor
final class GameModel: ObservableObject {
    @Published private(set) var state: RunState = .ready
    @Published private(set) var playerX: CGFloat = 0
    @Published private(set) var progress: CGFloat = 0

    // Green comment: the player position is normalized from -1 (left) to +1 (right).
    private let obstacles: [TrackObstacle] = [
        TrackObstacle(id: 1, lane: -0.65, progress: 0.22),
        TrackObstacle(id: 2, lane: 0.55, progress: 0.43),
        TrackObstacle(id: 3, lane: -0.1, progress: 0.68),
        TrackObstacle(id: 4, lane: 0.72, progress: 0.84)
    ]

    private var timer: Timer?

    func start() {
        guard state != .running else { return }
        reset()
        state = .running

        // Purple tip: a modest fixed tick keeps the prototype simple and predictable.
        timer = Timer.scheduledTimer(withTimeInterval: 1.0 / 30.0, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.advance() }
        }
    }

    func steer(to value: Double) {
        guard state == .running else { return }
        playerX = min(max(CGFloat(value), -0.92), 0.92)
        checkCollision()
    }

    func stop() {
        timer?.invalidate()
        timer = nil
    }

    private func advance() {
        guard state == .running else { return }
        progress = min(progress + 0.0035, 1.0)
        checkCollision()

        if progress >= 1.0 {
            state = .finished
            stop()
        }
    }

    private func checkCollision() {
        // Green comment: only check obstacles while they are close to the player.
        let hit = obstacles.contains { obstacle in
            abs(progress - obstacle.progress) < 0.018 &&
            abs(playerX - obstacle.lane) < 0.28
        }

        if hit {
            state = .crashed
            stop()
        }
    }

    private func reset() {
        stop()
        playerX = 0
        progress = 0
        state = .ready
    }

    deinit {
        timer?.invalidate()
    }
}
