import SwiftUI

struct GameView: View {
    @StateObject private var game = GameModel()
    @State private var crownPosition = 0.0

    var body: some View {
        GeometryReader { geometry in
            ZStack {
                Color.black.ignoresSafeArea()

                TrackCanvas(game: game)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 12)

                VStack(spacing: 5) {
                    HStack {
                        Text("SAME SPEED")
                            .font(.system(size: 9, weight: .bold, design: .rounded))
                            .tracking(1.2)
                        Spacer()
                        Text("\(Int(game.progress * 100))%")
                            .font(.system(size: 10, weight: .semibold, design: .monospaced))
                    }
                    .foregroundStyle(.white.opacity(0.9))

                    Spacer()

                    if game.state != .running {
                        VStack(spacing: 6) {
                            Text(statusTitle)
                                .font(.system(size: 14, weight: .bold, design: .rounded))
                                .foregroundStyle(.white)

                            Text(statusSubtitle)
                                .font(.system(size: 9, weight: .medium))
                                .foregroundStyle(.white.opacity(0.72))

                            Button(game.state == .ready ? "START" : "PLAY AGAIN") {
                                crownPosition = 0
                                game.start()
                            }
                            .font(.system(size: 11, weight: .bold, design: .rounded))
                            .tint(.green)
                        }
                        .padding(9)
                        .background(.black.opacity(0.82), in: RoundedRectangle(cornerRadius: 12))
                    } else {
                        Text("TURN CROWN TO STEER")
                            .font(.system(size: 8, weight: .semibold))
                            .tracking(0.8)
                            .foregroundStyle(.green)
                            .padding(.bottom, 2)
                    }
                }
                .padding(12)
            }
            .frame(width: geometry.size.width, height: geometry.size.height)
        }
        .focusable()
        .digitalCrownRotation(
            $crownPosition,
            from: -1.0,
            through: 1.0,
            by: 0.025,
            sensitivity: .low,
            isContinuous: false,
            isHapticFeedbackEnabled: true
        )
        .onChange(of: crownPosition) { newValue in
            game.steer(to: newValue)
        }
        .onDisappear { game.stop() }
    }

    private var statusTitle: String {
        switch game.state {
        case .ready: return "READY?"
        case .running: return ""
        case .crashed: return "CRASH!"
        case .finished: return "FINISH!"
        }
    }

    private var statusSubtitle: String {
        switch game.state {
        case .ready: return "Crown steers. Tap to start."
        case .running: return ""
        case .crashed: return "You hit an obstacle."
        case .finished: return "Course complete."
        }
    }
}

private struct TrackCanvas: View {
    @ObservedObject var game: GameModel

    var body: some View {
        Canvas { context, size in
            let track = CGRect(x: size.width * 0.12, y: 0, width: size.width * 0.76, height: size.height)
            context.fill(Path(roundedRect: track, cornerRadius: 16), with: .color(Color(white: 0.12)))

            for fraction in [0.34, 0.66] {
                var line = Path()
                let x = track.minX + track.width * fraction
                line.move(to: CGPoint(x: x, y: track.minY))
                line.addLine(to: CGPoint(x: x, y: track.maxY))
                context.stroke(line, with: .color(.white.opacity(0.22)), style: StrokeStyle(lineWidth: 1, dash: [5, 5]))
            }

            // Green comment: obstacles are placed ahead according to course progress.
            let obstacleRows: [(CGFloat, CGFloat)] = [
                (-0.65, 0.22), (0.55, 0.43), (-0.1, 0.68), (0.72, 0.84)
            ]
            for (lane, obstacleProgress) in obstacleRows {
                let distance = obstacleProgress - game.progress
                if distance > -0.05 && distance < 0.85 {
                    let x = track.midX + lane * track.width * 0.38
                    let y = track.maxY - distance * track.height
                    let rect = CGRect(x: x - 6, y: y - 6, width: 12, height: 12)
                    context.fill(Path(roundedRect: rect, cornerRadius: 3), with: .color(.red))
                }
            }

            let playerX = track.midX + game.playerX * track.width * 0.38
            let playerRect = CGRect(x: playerX - 8, y: track.maxY * 0.78 - 8, width: 16, height: 16)
            context.fill(Path(roundedRect: playerRect, cornerRadius: 4), with: .color(.green))
            context.stroke(Path(roundedRect: playerRect, cornerRadius: 4), with: .color(.white.opacity(0.8)), lineWidth: 1)
        }
    }
}
