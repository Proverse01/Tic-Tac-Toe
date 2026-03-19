document.addEventListener('DOMContentLoaded', () => {

    const welcomeScreen = document.getElementById('welcome-screen')
    const gameScreen    = document.getElementById('game-screen')
    const finalScreen   = document.getElementById('final-screen')

    const player1Input  = document.getElementById('player1-name')
    const player2Input  = document.getElementById('player2-name')
    const roundCountEl  = document.getElementById('round-count')
    const roundDownBtn  = document.getElementById('round-down')
    const roundUpBtn    = document.getElementById('round-up')
    const startBtn      = document.getElementById('start-btn')

    const squares       = document.getElementsByClassName('square')
    const winSvg        = document.getElementById('win-svg')
    const statusMessage = document.getElementById('status-message')
    const timerBar      = document.getElementById('timer-bar')
    const timerText     = document.getElementById('timer-text')
    const scoreEl1      = document.getElementById('score-1')
    const scoreEl2      = document.getElementById('score-2')
    const scoreName1    = document.getElementById('score-name-1')
    const scoreName2    = document.getElementById('score-name-2')
    const roundDisplay  = document.getElementById('round-display')
    const roundsLeft    = document.getElementById('rounds-left')
    const nextRoundBtn  = document.getElementById('restart-round-btn')
    const quitBtn       = document.getElementById('quit-btn')

    const finalTitle    = document.getElementById('final-title')
    const finalWinner   = document.getElementById('final-winner')
    const finalName1    = document.getElementById('final-name-1')
    const finalName2    = document.getElementById('final-name-2')
    const finalNum1     = document.getElementById('final-num-1')
    const finalNum2     = document.getElementById('final-num-2')
    const rematchBtn    = document.getElementById('rematch-btn')
    const homeBtn       = document.getElementById('home-btn')

    const coinOverlay   = document.getElementById('coin-overlay')
    const coinEl        = document.getElementById('coin')
    const coinResult    = document.getElementById('coin-result')
    const coinContinue  = document.getElementById('coin-continue')

    const TIMER_SECONDS = 15
    const players = ['X', 'O']
    let player1Name, player2Name
    let totalRounds, currentRound
    let scores, currentPlayer, gameOver, timerInterval, timeLeft

    const winning_combinations = [
        [0,1,2], [3,4,5], [6,7,8],
        [0,3,6], [1,4,7], [2,5,8],
        [0,4,8], [2,4,6]
    ]

    const winLineCoords = {
        '0,1,2': [20,  60,  340, 60],
        '3,4,5': [20,  180, 340, 180],
        '6,7,8': [20,  300, 340, 300],
        '0,3,6': [60,  20,  60,  340],
        '1,4,7': [180, 20,  180, 340],
        '2,5,8': [300, 20,  300, 340],
        '0,4,8': [20,  20,  340, 340],
        '2,4,6': [340, 20,  20,  340],
    }

    let selectedRounds = 3
    roundDownBtn.addEventListener('click', () => {
        if (selectedRounds > 1) {
            selectedRounds--
            roundCountEl.textContent = selectedRounds
        }
    })
    roundUpBtn.addEventListener('click', () => {
        if (selectedRounds < 10) {
            selectedRounds++
            roundCountEl.textContent = selectedRounds
        }
    })

    startBtn.addEventListener('click', () => {
        player1Name = player1Input.value.trim() || 'Player 1'
        player2Name = player2Input.value.trim() || 'Player 2'
        totalRounds = selectedRounds
        currentRound = 1
        scores = [0, 0]

        scoreName1.textContent = player1Name
        scoreName2.textContent = player2Name
        scoreEl1.textContent = '0'
        scoreEl2.textContent = '0'

        welcomeScreen.classList.add('hide')
        setTimeout(() => {
            gameScreen.classList.add('show')
            showCoinFlip()
        }, 500)
    })

    function showCoinFlip() {
        coinOverlay.classList.add('show')
        coinEl.style.animation = 'none'
        coinResult.classList.remove('show')
        coinContinue.classList.remove('show')
        coinEl.textContent = '🪙'

        setTimeout(() => {
            coinEl.style.animation = 'coinFlip 1.5s ease forwards'
        }, 50)

        setTimeout(() => {
            const goesFirst = Math.random() < 0.5 ? 0 : 1
            currentPlayer = players[goesFirst]
            const firstName = goesFirst === 0 ? player1Name : player2Name
            coinEl.textContent = goesFirst === 0 ? '⚔️' : '🛡️'
            coinResult.textContent = `${firstName} goes first!`
            coinResult.classList.add('show')
            coinContinue.classList.add('show')
        }, 1800)
    }

    coinContinue.addEventListener('click', () => {
        coinOverlay.classList.remove('show')
        coinContinue.classList.remove('show')
        coinResult.classList.remove('show')
        startRound()
    })

    function startRound() {
        gameOver = false
        clearBoard()
        updateRoundDisplay()
        setStatus(`${getPlayerName(currentPlayer)}'s turn!`)
        startTimer()
    }

    function startTimer() {
        clearInterval(timerInterval)
        timeLeft = TIMER_SECONDS
        updateTimerUI()

        timerInterval = setInterval(() => {
            timeLeft--
            updateTimerUI()
            if (timeLeft <= 0) {
                clearInterval(timerInterval)
                handleTimeout()
            }
        }, 1000)
    }

    function updateTimerUI() {
        timerText.textContent = timeLeft
        const pct = (timeLeft / TIMER_SECONDS) * 100
        timerBar.style.width = pct + '%'
        if (timeLeft <= 5) {
            timerBar.classList.add('warning')
        } else {
            timerBar.classList.remove('warning')
        }
    }

    function handleTimeout() {
        if (gameOver) return
        setStatus(`⏰ Time's up! ${getPlayerName(currentPlayer)} lost their turn!`)
        switchPlayer()
        setTimeout(() => {
            setStatus(`${getPlayerName(currentPlayer)}'s turn!`)
            startTimer()
        }, 1500)
    }

    for (let i = 0; i < squares.length; i++) {
        squares[i].addEventListener('click', () => {
            if (squares[i].textContent !== '' || gameOver) return

            squares[i].textContent = currentPlayer
            squares[i].classList.add(currentPlayer === 'X' ? 'x-mark' : 'o-mark')
            squares[i].classList.add('placed')
            squares[i].addEventListener('animationend', () => {
                squares[i].classList.remove('placed')
            }, { once: true })

            const winCombo = getWinCombo(currentPlayer)
            if (winCombo) {
                gameOver = true
                clearInterval(timerInterval)

                const winnerName = getPlayerName(currentPlayer)
                setStatus(`🎉 ${winnerName} wins this round!`)

                const idx = currentPlayer === 'X' ? 0 : 1
                scores[idx]++
                updateScoreboard(idx)

                for (let j = 0; j < squares.length; j++) {
                    if (!winCombo.includes(j)) squares[j].classList.add('dimmed')
                }
                drawWinLine(winCombo)

                setTimeout(() => {
                    if (currentRound >= totalRounds) {
                        showFinalScreen()
                    }
                }, 1800)
                return
            }

            if (checkTie()) {
                gameOver = true
                clearInterval(timerInterval)
                setStatus(`🤝 It's a tie!`)
                setTimeout(() => {
                    if (currentRound >= totalRounds) {
                        showFinalScreen()
                    }
                }, 1800)
                return
            }

            switchPlayer()
            setStatus(`${getPlayerName(currentPlayer)}'s turn!`)
            startTimer()
        })
    }

    nextRoundBtn.addEventListener('click', () => {
        if (currentRound >= totalRounds) {
            showFinalScreen()
            return
        }
        currentRound++
        switchPlayer()
        startRound()
    })

    quitBtn.addEventListener('click', () => {
        clearInterval(timerInterval)
        showFinalScreen()
    })

    function showFinalScreen() {
        clearInterval(timerInterval)
        gameScreen.classList.add('hide')
        gameScreen.classList.remove('show')

        finalName1.textContent = player1Name
        finalName2.textContent = player2Name
        finalNum1.textContent  = scores[0]
        finalNum2.textContent  = scores[1]

        if (scores[0] > scores[1]) {
            finalWinner.textContent = `🏆 ${player1Name} wins the match!`
        } else if (scores[1] > scores[0]) {
            finalWinner.textContent = `🏆 ${player2Name} wins the match!`
        } else {
            finalWinner.textContent = `🤝 It's a draw!`
        }

        setTimeout(() => finalScreen.classList.add('show'), 300)
    }

    rematchBtn.addEventListener('click', () => {
        finalScreen.classList.remove('show')
        finalScreen.classList.add('hide')
        setTimeout(() => {
            finalScreen.classList.remove('hide')
            gameScreen.classList.remove('hide')
            gameScreen.classList.add('show')
            currentRound = 1
            scores = [0, 0]
            scoreEl1.textContent = '0'
            scoreEl2.textContent = '0'
            showCoinFlip()
        }, 500)
    })

    homeBtn.addEventListener('click', () => {
        finalScreen.classList.remove('show')
        finalScreen.classList.add('hide')
        setTimeout(() => {
            finalScreen.classList.remove('hide')
            gameScreen.classList.remove('show')
            gameScreen.classList.remove('hide')
            welcomeScreen.classList.remove('hide')
        }, 500)
    })

    function getPlayerName(player) {
        return player === 'X' ? player1Name : player2Name
    }

    function setStatus(msg) {
        statusMessage.textContent = msg
    }

    function switchPlayer() {
        currentPlayer = currentPlayer === players[0] ? players[1] : players[0]
    }

    function updateScoreboard(idx) {
        if (idx === 0) {
            scoreEl1.textContent = scores[0]
            scoreEl1.classList.add('pop')
            scoreEl1.addEventListener('animationend', () => scoreEl1.classList.remove('pop'), { once: true })
        } else {
            scoreEl2.textContent = scores[1]
            scoreEl2.classList.add('pop')
            scoreEl2.addEventListener('animationend', () => scoreEl2.classList.remove('pop'), { once: true })
        }
    }

    function updateRoundDisplay() {
        roundDisplay.textContent = `Round ${currentRound}`
        roundsLeft.textContent = `of ${totalRounds}`
    }

    function clearBoard() {
        for (let i = 0; i < squares.length; i++) {
            squares[i].textContent = ''
            squares[i].className = 'square'
        }
        while (winSvg.firstChild) winSvg.removeChild(winSvg.firstChild)
    }

    function getWinCombo(player) {
        for (let i = 0; i < winning_combinations.length; i++) {
            const [a, b, c] = winning_combinations[i]
            if (squares[a].textContent === player &&
                squares[b].textContent === player &&
                squares[c].textContent === player) {
                return winning_combinations[i]
            }
        }
        return null
    }

    function checkTie() {
        for (let i = 0; i < squares.length; i++) {
            if (squares[i].textContent === '') return false
        }
        return true
    }

    function drawWinLine(combo) {
        const key = combo.join(',')
        const coords = winLineCoords[key]
        if (!coords) return
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
        line.setAttribute('x1', coords[0])
        line.setAttribute('y1', coords[1])
        line.setAttribute('x2', coords[2])
        line.setAttribute('y2', coords[3])
        winSvg.appendChild(line)
    }

    if (!document.getElementById('coin-overlay')) {
        const overlay = document.createElement('div')
        overlay.id = 'coin-overlay'
        overlay.innerHTML = `
            <div id="coin-box">
                <div id="coin">🪙</div>
                <div id="coin-result"></div>
                <button id="coin-continue">Let's Go!</button>
            </div>
        `
        document.body.appendChild(overlay)
    }
})