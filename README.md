# Same Speed

**Play: https://lexzeon.github.io/same-speed/**

![The box running through a tunnel of black frames](cover.jpg)

A black box runs along a track and you jump over spikes. One hit and you start over. Every gate adds one camera or animation trick that makes the box look faster: stretch, motion blur, a low camera, a widening field of view, banking, peripheral blur, a closing tunnel. The box itself does 10 blocks a second from the first gate to the last.

![Nine moments from the level, each with a different camera](views.jpg)

## Ways to play

| Mode | How it works |
| --- | --- |
| Start to finish | 68 seconds, one life. Practice lets you restart at the last gate, or start from any section |
| Race on this screen | Black box against red box, split screen. A crash puts you back at the last gate |
| Race online | Create a room and send the link. Two to four boxes |

Jump with Space, a click or a tap. Hold to keep jumping. In a race on one screen, black uses W and red uses the up arrow, or each player taps their half.

Rule of thumb: jump when you cross a bar on the track. The bars are also the beat of the music.

If the camera makes you feel sick, turn on Steady camera in the menu.

## Credits

- **[Wonka](https://github.com/Wonka15)**: the idea and the prompt
- **[LexZeon](https://github.com/LexZeon)**: ran the AI and keeps the game up
- **Claude**, by Anthropic: built it
- **[Daniel Davis](https://lnkd.in/p/gDd-nuut)**: the post about making things feel fast without changing their speed, which this level walks through. Not involved in this project
- **Rika**, the Discord bot: kept asking which mode to build first

## Changing it

There is nothing to install or build. It is plain HTML, CSS and JavaScript.

1. Make a branch. If you are not a collaborator, fork the repository first.
2. Edit `js/level.js`. The maps are drawn with keyboard characters, and the top of the file explains them. On GitHub, the pencil icon edits in the browser.
3. To play your version, turn on Pages for your fork, or download it and open `index.html`.
4. Open a pull request. GitHub runs `test.js`, which plays the level and fails if it cannot be finished.

Using an AI to help? [AGENTS.md](AGENTS.md) tells it how the project works. If your AI cannot open the repository, paste that file into the chat first.

## Online races

Players connect directly to each other. [PeerJS](https://peerjs.com) and its free public server introduce them. That means players in a room can see each other's network address, so play with people you know. Some school and office networks block direct connections. Nothing is loaded from PeerJS until someone creates or joins a room.

## License

[MIT](LICENSE). The Archivo font is loaded from Google Fonts, under the SIL Open Font License. PeerJS is MIT.
