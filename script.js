document.addEventListener('DOMContentLoaded', () => {
    const modeScreen         = document.getElementById('mode-screen')
    const singleBtn          = document.getElementById('single-btn')
    const multiBtn           = document.getElementById('multi-btn')
    const modeRoundDownBtn   = document.getElementById('mode-round-down')
    const modeRoundUpBtn     = document.getElementById('mode-round-up')
    const modeRoundCountEl   = document.getElementById('mode-round-count')        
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
    let scores, currentPlayer, gameOver, timerInterval, timeLeft, gameMode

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

    modeRoundDownBtn.addEventListener('click', () => {
        if (selectedRounds > 1) {
            selectedRounds--
            modeRoundCountEl.textContent = selectedRounds
            roundCountEl.textContent = selectedRounds
        }
    })

    modeRoundUpBtn.addEventListener('click', () => {
        if (selectedRounds < 10) {
            selectedRounds++
            modeRoundCountEl.textContent = selectedRounds
            roundCountEl.textContent = selectedRounds
        }
    })

    singleBtn.addEventListener('click', () => {
        gameMode = 'single'
        modeScreen.style.display = 'none' 
        welcomeScreen.style.opacity = '1'
        welcomeScreen.style.pointerEvents = 'all'
        welcomeScreen.style.transform = 'translateY(0)'
        document.getElementById('player2-col').style.display = 'none'
        document.getElementById('vs-block').textContent = 'VS 🤖'
    })

    multiBtn.addEventListener('click', () => {
        gameMode = 'multi'
        modeScreen.style.display = 'none'
        welcomeScreen.style.opacity = '1'
        welcomeScreen.style.pointerEvents = 'all'
        welcomeScreen.style.transform = 'translateY(0)'
        document.getElementById('player2-col').style.display = 'flex'
        document.getElementById('vs-block').textContent = 'VS'
    })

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
        player2Name = gameMode === 'single' ? 'BOT' : player2Input.value.trim() || 'Player 2'
        totalRounds = selectedRounds
        currentRound = 1
        scores = [0, 0]

        scoreName1.textContent = player1Name
        scoreName2.textContent = player2Name
        scoreEl1.textContent = '0'
        scoreEl2.textContent = '0'

        welcomeScreen.style.display = 'none'
        gameScreen.classList.add('show')
        showCoinFlip()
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
        nextRoundBtn.textContent = 'Next Round'
        
        if (gameMode === 'single' && currentPlayer === 'O') {
            setStatus(`🤖 Bot is thinking...`)
            triggerBotMove()
        } else {
            setStatus(`${getPlayerName(currentPlayer)}'s turn!`)
            startTimer()
        }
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
            if (gameMode === 'single' && currentPlayer === 'O') {
                setStatus(`🤖 Bot is thinking...`)
                triggerBotMove()
            } else {
                setStatus(`${getPlayerName(currentPlayer)}'s turn!`)
                startTimer()
            }
        }, 1500)
    }

    for (let i = 0; i < squares.length; i++) {
        squares[i].addEventListener('click', () => {
            if (gameMode === 'single' && currentPlayer === 'O') return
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
                    nextRoundBtn.textContent = currentRound >= totalRounds ? 'See Results 🏆' : 'Next Round'
                }, 1800)
                return
            }

            if (checkTie()) {
                gameOver = true
                clearInterval(timerInterval)
                setStatus(`🤝 It's a tie!`)
                setTimeout(() => {
                    nextRoundBtn.textContent = currentRound >= totalRounds ? 'See Results 🏆' : 'Next Round'
                }, 1800)
                return
            }

            switchPlayer()
            setStatus(`${getPlayerName(currentPlayer)}'s turn!`)

            if (gameMode === 'single' && currentPlayer === 'O') {
                clearInterval(timerInterval)
                setStatus(`🤖 Bot is thinking...`)
                triggerBotMove()
            } else {
                startTimer()
            }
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
        location.reload() 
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

    function botMove() {
        // STEP 1: Check if bot can win
        for (let i = 0; i < winning_combinations.length; i++) {
            const [a, b, c] = winning_combinations[i]
            if (squares[a].textContent === 'O' && squares[b].textContent === 'O' && squares[c].textContent === '') return c
            if (squares[a].textContent === 'O' && squares[c].textContent === 'O' && squares[b].textContent === '') return b
            if (squares[b].textContent === 'O' && squares[c].textContent === 'O' && squares[a].textContent === '') return a
        }

        // STEP 2: Block player from winning
        for (let i = 0; i < winning_combinations.length; i++) {
            const [a, b, c] = winning_combinations[i]
            if (squares[a].textContent === 'X' && squares[b].textContent === 'X' && squares[c].textContent === '') return c
            if (squares[a].textContent === 'X' && squares[c].textContent === 'X' && squares[b].textContent === '') return b
            if (squares[b].textContent === 'X' && squares[c].textContent === 'X' && squares[a].textContent === '') return a
        }

        // STEP 3: Play randomly
        const empty = []
        for (let i = 0; i < squares.length; i++) {
            if (squares[i].textContent === '') empty.push(i)
        }
        return empty[Math.floor(Math.random() * empty.length)]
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

    function triggerBotMove() {
        setTimeout(() => {
            if (gameOver) return
            const move = botMove()
            if (move === undefined) return

            squares[move].textContent = 'O'
            squares[move].classList.add('o-mark')
            squares[move].classList.add('placed')
            squares[move].addEventListener('animationend', () => {
                squares[move].classList.remove('placed')
            }, { once: true })

            const winCombo = getWinCombo('O')
            if (winCombo) {
                gameOver = true
                clearInterval(timerInterval)
                setStatus(`🤖 BOT wins this round!`)
                scores[1]++
                updateScoreboard(1)
                for (let j = 0; j < squares.length; j++) {
                    if (!winCombo.includes(j)) squares[j].classList.add('dimmed')
                }
                drawWinLine(winCombo)
                setTimeout(() => {
                    nextRoundBtn.textContent = currentRound >= totalRounds ? 'See Results 🏆' : 'Next Round'
                }, 1800)
                return
            }

            if (checkTie()) {
                gameOver = true
                clearInterval(timerInterval)
                setStatus(`🤝 It's a tie!`)
                setTimeout(() => {
                    nextRoundBtn.textContent = currentRound >= totalRounds ? 'See Results 🏆' : 'Next Round'
                }, 1800)
                return
            }

            currentPlayer = 'X'
            setStatus(`${getPlayerName('X')}'s turn!`)
            startTimer()
        }, 700)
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
})