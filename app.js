const cars = [];
let carCounter = 0;

const seedCars = [
    { name: 'Carlos', plate: 'ABC123', phone: '0984113102' },
    { name: 'María', plate: null, phone: null },
    { name: 'Luis', plate: 'XYZ789', phone: '595984113102' },
    { name: 'Ana', plate: null, phone: '984113102' }
];

function init() {
    seedCars.forEach(car => {
        const display = car.plate ? `${car.name} ${car.plate}` : car.name;
        addCar(display, car.phone);
    });
    render();
    document.getElementById('addCar').addEventListener('click', () => {
        const name = prompt('Nombre del cliente:');
        if (!name) return;
        const chapa = prompt('Chapa (opcional, Enter para omitir):');
        const phone = prompt('Número de WhatsApp (opcional, Enter para omitir):');
        const display = chapa ? `${name} ${chapa.toUpperCase()}` : name;
        addCar(display, phone || null);
        render();
    });
}

function addCar(display, phone = null) {
    cars.push({
        id: ++carCounter,
        display,
        phone,
        status: 'waiting',
        arrivalTime: new Date()
    });
}

function moveCar(id) {
    const car = cars.find(c => c.id === id);
    if (!car) return;

    if (car.status === 'waiting') {
        car.status = 'washing';
    } else if (car.status === 'washing') {
        car.status = 'ready';
    }
    render();
}

function normalizePhone(phone) {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('595')) return digits;
    if (digits.startsWith('0')) return '595' + digits.slice(1);
    return '595' + digits;
}

function getWhatsAppLink(phone, display) {
    if (!phone) return null;
    const normalized = normalizePhone(phone);
    const name = display.split(' ')[0];
    const message = name ?
        `Hola ${name}, ya está listo tu auto. Pasalo a buscar cuando quieras.` :
        `Ya está listo tu auto. Pasalo a buscar cuando quieras.`;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

function formatTime(date) {
    return date.toLocaleTimeString('es-PA', { hour: '2-digit', minute: '2-digit' });
}

function render() {
    ['waiting', 'washing', 'ready'].forEach(status => {
        const list = document.getElementById(`${status}List`);
        const section = document.getElementById(status);
        const statusCars = cars.filter(c => c.status === status);

        section.querySelector('.count').textContent = statusCars.length;

        list.innerHTML = statusCars.map(car => {
            const nextStatus = car.status === 'waiting' ? 'Lavar' :
                             car.status === 'washing' ? 'Listo' : null;

            const whatsappLink = car.status === 'ready' ? getWhatsAppLink(car.phone, car.display) : null;

            return `
                <div class="car-card">
                    <div class="car-info">
                        <span class="car-plate">${car.display}</span>
                        <span class="car-time">${formatTime(car.arrivalTime)}</span>
                    </div>
                    <div class="car-actions">
                        ${nextStatus ? `<button class="btn-move" onclick="moveCar(${car.id})">${nextStatus}</button>` : ''}
                        ${car.status === 'ready' ? `
                            ${whatsappLink ?
                                `<a href="${whatsappLink}" class="btn-notify" target="_blank">Avisar al dueño</a>` :
                                `<button class="btn-notify disabled">Sin número</button>`
                            }
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');
    });
}

init();
