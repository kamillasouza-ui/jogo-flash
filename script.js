const flash = document.getElementById('player');
const gameElement = document.getElementById('game-element');
const gameOverScreen = document.querySelector('.game-over');
const restartButton = document.querySelector('.restart-button');
const scoreValue = document.getElementById('score-value');
const finalScore = document.getElementById('final-score');
const abilityStatus = document.getElementById('ability-status');

const btnJump = document.getElementById('btn-jump');
const btnInvincible = document.getElementById('btn-invincible');

let loopTimer;
let score = 0;
let elementPositionX = 950; 
let gameSpeed = 8; 

// 0 = Bola de Fogo (Obstáculo), 1 = Raio Chão (Recompensa), 2 = Raio Ar (Recompensa)
let elementType = 0; 

let isInvincible = false;
let isAbilityReady = true;

// Executa o pulo de forma limpa
const performJump = () => {
    if (flash.classList.contains('flash-jump')) return;
    flash.classList.add('flash-jump');
    setTimeout(() => { flash.classList.remove('flash-jump'); }, 550);
};

// Mecânica de Invenção: Invencibilidade Temporária
const activateInvincibility = () => {
    if (!isAbilityReady || isInvincible) return;

    isInvincible = true;
    isAbilityReady = false;
    abilityStatus.textContent = "ATIVADO";
    abilityStatus.style.color = "#00ffcc";
    flash.classList.add('invincible-active');

    // Duração do efeito (3 segundos)
    setTimeout(() => {
        isInvincible = false;
        flash.classList.remove('invincible-active');
        abilityStatus.textContent = "RECARREGANDO";
        abilityStatus.style.color = "#ff3333";

        // Tempo de recarga (6 segundos)
        setTimeout(() => {
            isAbilityReady = true;
            abilityStatus.textContent = "PRONTO";
            abilityStatus.style.color = "#00ffcc";
        }, 6000);
    }, 3000);
};

// Sorteia o próximo elemento garantindo que ele fique visível
const spawnNext = () => {
    gameElement.classList.remove('item-air');
    gameElement.style.display = 'block'; // CORREÇÃO: Garante o reaparecimento do item
    gameElement.style.opacity = '1';
    
    // Define a posição inicial segura na lateral direita do tabuleiro
    const boardWidth = document.querySelector('.game-board').offsetWidth;
    elementPositionX = boardWidth > 0 ? boardWidth + 20 : 850;
    
    elementType = Math.floor(Math.random() * 3); // Sorteia entre 0, 1 ou 2
    
    if (elementType === 0) {
        gameElement.src = 'bola.gif';
    } else if (elementType === 1) {
        gameElement.src = 'raio.gif'; 
    } else {
        gameElement.src = 'raio.gif'; 
        gameElement.classList.add('item-air');
    }
};

// Motor Principal do Jogo (Física e Colisões Otimizadas)
const runEngine = () => {
    loopTimer = setInterval(() => {
        // Movimentação progressiva baseada na velocidade atual
        elementPositionX -= gameSpeed;
        gameElement.style.left = `${elementPositionX}px`;

        // Se o objeto passou direto pela esquerda sem ser pego
        if (elementPositionX < -90) {
            spawnNext();
            gameSpeed += 0.15; // Ajustado para aceleração mais suave e justa
        }

        // Leitura em tempo real das posições físicas dos elementos
        const flashPositionY = +window.getComputedStyle(flash).bottom.replace('px', '');
        
        // Área de Contato Dinâmica (Hitbox Lateral Ajustada)
        const hitZoneStart = 130;
        const hitZoneEnd = 45;

        if (elementPositionX <= hitZoneStart && elementPositionX > hitZoneEnd) {
            
            // CASO 1: BOLA DE FOGO (OBSTÁCULO DA MORTE)
            if (elementType === 0) {
                if (flashPositionY < 65 && !isInvincible) {
                    // Impacto fatal registrado
                    clearInterval(loopTimer);
                    gameElement.style.left = `${elementPositionX}px`;
                    flash.style.bottom = `${flashPositionY}px`;
                    
                    finalScore.textContent = score;
                    gameOverScreen.style.visibility = 'visible';
                    gameOverScreen.style.opacity = '1';
                }
            } 
            
            // CASO 2: RAIO NO CHÃO (RECOMPENSA COLETÁVEL)
            else if (elementType === 1) {
                if (flashPositionY < 65 && gameElement.style.display !== 'none') {
                    score += 1; 
                    scoreValue.textContent = score;
                    gameElement.style.display = 'none'; // Coleta o item instantaneamente
                }
            } 
            
            // CASO 3: RAIO NO AR (RECOMPENSA COLETÁVEL NO PULO)
            else if (elementType === 2) {
                if (flashPositionY > 60 && gameElement.style.display !== 'none') {
                    score += 1; 
                    scoreValue.textContent = score;
                    gameElement.style.display = 'none'; // Coleta o item instantaneamente
                }
            }
        }

    }, 10);
};

// Reinicializador Completo do Sistema (Sem resíduos da partida anterior)
const resetGame = () => {
    gameOverScreen.style.opacity = '0';
    gameOverScreen.style.visibility = 'hidden';
    
    gameSpeed = 8;
    score = 0;
    scoreValue.textContent = '0';
    flash.style.bottom = '0px';
    
    clearInterval(loopTimer);
    spawnNext();
    runEngine();
};

// Gerenciador de Comandos por Teclado
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault(); // Impede o navegador de rolar a página para baixo
        performJump();
    }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        activateInvincibility();
    }
});

// Suporte para Dispositivos de Toque / Mobile Controls
if (btnJump && btnInvincible) {
    btnJump.addEventListener('click', performJump);
    btnInvincible.addEventListener('click', activateInvincibility);
}
restartButton.addEventListener('click', resetGame);

// Ativação Inicial Automática ao Carregar a Página
spawnNext();
runEngine();