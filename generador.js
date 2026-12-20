const longitud = document.querySelector('#longitud');
const menos = document.querySelector('#menos');
const mas = document.querySelector('#mas');
const cantidad = document.querySelector('#cantidad');
const clave = document.querySelector('#clave');
const aviso = document.querySelector('#aviso');
const copiar = document.querySelector('#copiar');
const generar = document.querySelector('#generar');
const opciones = document.querySelectorAll('#tipos input');

const palabras = `abeja abril acero agua aire ala alba aldea alma alto amigo ancla arena arco arte atlas ave azul barco barro base bosque brisa brote buho caja calma campo canal canto capa cara carta casa casco castor cebra cena centro cerro cielo cinta cisne ciudad clave coco cola color cometa copa coral costa crema cristal cruz cubo cueva dado delta diente disco dulce eco elfo enero espejo estrella faro fiesta flor fuego fuente gato globo gota grano gris hada hoja hielo hilo isla jade jarra jazmin juego junio lago lana leche libro lima lince llave lluvia lobo loto luna luz madera magia mango mapa mar marco marea mesa miel molino monte mundo nieve noche norte nube ola oliva oro oso palma papel parque pato perla pez piano piedra pino planeta playa pluma polo puente puerta queso rama rayo reloj remo rio roca rojo rosa ruta sal salto selva sombra sol sur taza tela tigre torre tren trigo valle vela verde viento vida vino zorro
abeto abrazo acento adorno aguja alerta almendra amigo anillo antena ardilla aroma arroz aurora aviso barco baya beso blanco bosque botella brazo burbuja caballo cabra cacao camino campana canela caracol carbono caza cereza circo claro cobre coche cofre conejo corona corte cuadro cuerda danza desierto dibujo duda duende espada espuma estrella falda familia foca fruta gema gigante gorra guitarra harina hierba hogar horno huella humo invierno jardin joya julio kiwi laguna lava leon letra lienzo llama madera maleta manzana martes metal minuto mochila moneda motor naranja niebla nogal oasis oeste oveja pajaro pan papel pared patio pausa pera peso pico piel plata plaza poder polvo premio pulpo punta radio raiz rana regalo reina ritmo rueda sabor seda silla sirena sopa suerte tambor tarde techo tiempo tinta tierra tortuga traje trueno uva vaso verano viaje villa vuelo zapato`.split(/\s+/);
const lista = [...new Set(palabras)];

function azar(n) {
  const dato = new Uint32Array(1);
  const limite = 2 ** 32 - (2 ** 32 % n);
  do crypto.getRandomValues(dato); while (dato[0] >= limite);
  return dato[0] % n;
}

function memorable(largo, separador, iniciales, sufijo) {
  const partes = Array.from({length:largo}, () => {
    const p = lista[azar(lista.length)];
    return iniciales ? p[0].toUpperCase() + p.slice(1) : p;
  });
  if (sufijo) partes.push(String(azar(100)).padStart(2,'0'));
  return {texto:partes.join(separador), bits:largo*Math.log2(lista.length) + (sufijo ? Math.log2(100) : 0)};
}

function crearClave(largo, grupos, unicos, sinCero = false) {
  const alfabeto = grupos.join('');
  if (!grupos.length) return {error:'Selecciona al menos un tipo de carácter.'};
  if (grupos.includes('')) return {error:'Añade signos de puntuación o desactiva Símbolos.'};
  if (unicos && largo > alfabeto.length)
    return {error:'Solo hay ' + alfabeto.length + ' caracteres distintos. Reduce la longitud o permite repeticiones.'};

  let texto;
  do {
    let disponibles = alfabeto;
    texto = '';
    while (texto.length < largo) {
      const c = disponibles[azar(disponibles.length)];
      if (sinCero && !texto && c === '0') continue;
      texto += c;
      if (unicos) disponibles = disponibles.replace(c,'');
    }
  } while (!grupos.every(g => [...texto].some(c => g.includes(c))));

  // Contar las combinaciones válidas descontando los grupos ausentes.
  let total = 0;
  for (let mascara=0; mascara<2**grupos.length; mascara++) {
    let n = alfabeto.length, combinaciones = 1;
    grupos.forEach((g,i) => {
      if (mascara & (1<<i)) { n -= g.length; combinaciones *= -1; }
    });
    for (let i=0; i<largo; i++) combinaciones *= unicos ? n-i : n;
    total += combinaciones;
  }
  return {texto, bits:Math.log2(total * (sinCero ? 0.9 : 1))};
}

const campo = id => document.getElementById(id);
const modos = [
  {min:8,max:64,valor:16,unidad:'Longitud',accion:'Generar contraseña'},
  {min:3,max:12,valor:7,unidad:'Palabras',accion:'Generar frase'},
  {min:4,max:8,valor:6,unidad:'Dígitos',accion:'Generar PIN'}
];
let modo = 0;
const botones = document.querySelectorAll('nav button');
const paneles = campo('paneles');
const simbolos = campo('simbolos');
simbolos.value = opciones[3].value;

function obtener(largo) {
  if (modo === 1) return memorable(largo, campo('separador').value, campo('iniciales').checked, campo('sufijo').checked);
  if (modo === 2) return crearClave(largo, ['0123456789'], campo('distintos').checked, campo('inicio').checked);
  simbolos.disabled = !opciones[3].checked;
  const signos = [...new Set(simbolos.value)].filter(c => /^[!-~]$/.test(c) && !/[a-z0-9]/i.test(c)).join('');
  if (!simbolos.disabled && [...simbolos.value].some(c => !signos.includes(c)))
    return {error:'Usa solo símbolos del teclado ASCII, sin letras, números ni espacios.'};
  const grupos = [...opciones].filter(o => o.checked).map(o => {
    const grupo = o === opciones[3] ? signos : o.value;
    return campo('confusos').checked ? grupo.replace(/[0O1lI]/g,'') : grupo;
  });
  return crearClave(largo, grupos, campo('unicos').checked);
}

const ver = document.querySelector('#ver');
const tema = document.querySelector('#tema');
const nivel = document.querySelector('#nivel');
let secreto = '', oculta = false, temporizador;

const ondas = document.querySelector('#ondas');
for (let i=0; i<42; i++) {
  const curva = document.createElementNS('http://www.w3.org/2000/svg','path');
  curva.setAttribute('d', `M-10 ${350+i*8} C300 ${230+i*14} 320 ${860-i*6} 760 560 S1180 ${120+i*13} 1450 ${310+i*6}`);
  ondas.append(curva);
}

function mostrar() {
  clave.replaceChildren();
  if (oculta) {
    clave.textContent = '•'.repeat(secreto.length);
    return;
  }
  for (const c of secreto) {
    const letra = document.createElement('span');
    letra.textContent = c;
    letra.style.animationDelay = Math.min(clave.childElementCount*9,250)+'ms';
    if (/[a-z]/i.test(c)) letra.style.color = 'inherit';
    else if (/\d/.test(c)) letra.className = 'numero';
    clave.append(letra);
  }
}

function actualizar() {
  const largo = Number(longitud.value);
  menos.disabled = largo <= Number(longitud.min);
  mas.disabled = largo >= Number(longitud.max);
  if (cantidad.valueAsNumber !== largo) cantidad.value = largo;
  longitud.style.setProperty('--p', (largo-longitud.min)/(longitud.max-longitud.min)*100+'%');
  clearTimeout(temporizador);
  modos[modo].valor = largo;
  copiar.classList.remove('listo');
  const {texto = '', bits = 0, error = ''} = obtener(largo);
  copiar.disabled = generar.disabled = ver.disabled = !!error;
  aviso.textContent = error;
  secreto = texto;
  mostrar();
  const grado = error ? 0 : bits < 50 ? 1 : bits < 75 ? 2 : bits < 95 ? 3 : 4;
  nivel.style.color = ['','coral','var(--medio, #efb337)','var(--mint)','var(--mint)'][grado];
  nivel.querySelector('b').textContent = (error ? '' : Math.floor(bits)+' bits · ') + ['','Débil','Media','Fuerte','Muy fuerte'][grado];
  nivel.querySelectorAll('i').forEach((barra,i) => barra.style.background = i < grado ? 'currentColor' : '');
}

tema.onclick = () => tema.setAttribute('aria-pressed', document.body.classList.toggle('claro'));
ver.onclick = () => {
  oculta = !oculta;
  ver.classList.toggle('oculta',oculta);
  ver.setAttribute('aria-label', oculta ? 'Mostrar contraseña' : 'Ocultar contraseña');
  mostrar();
};

copiar.onclick = async () => {
  const texto = secreto;
  clearTimeout(temporizador);
  try {
    await navigator.clipboard.writeText(texto);
    if (secreto !== texto) return;
    copiar.classList.add('listo');
    aviso.textContent = '¡Copiado!';
    temporizador = setTimeout(() => {
      copiar.classList.remove('listo');
      aviso.textContent = '';
    }, 1800);
  } catch {
    if (secreto !== texto) return;
    if (oculta) {
      aviso.textContent = 'Muestra la contraseña para copiarla manualmente.';
      return;
    }
    window.getSelection().selectAllChildren(clave);
    aviso.textContent = 'Usa Ctrl+C o el menú Copiar para copiar la selección.';
  }
};

function aplicarCantidad(confirmar) {
  const numero = cantidad.valueAsNumber;
  if (!confirmar && !cantidad.validity.valid) return;
  if (Number.isFinite(numero)) {
    const anterior = longitud.value;
    longitud.value = Math.round(numero);
    if (longitud.value !== anterior) actualizar();
  }
  if (confirmar) cantidad.value = longitud.value;
}

cantidad.addEventListener('focus', () => cantidad.select());
cantidad.addEventListener('input', () => aplicarCantidad(false));
cantidad.addEventListener('blur', () => aplicarCantidad(true));
cantidad.addEventListener('keydown', evento => {
  if (evento.key === 'Enter') cantidad.blur();
});

menos.onclick = () => {
  longitud.stepDown();
  actualizar();
};
mas.onclick = () => {
  longitud.stepUp();
  actualizar();
};
longitud.addEventListener('input', actualizar);
paneles.addEventListener('input', actualizar);
botones.forEach((boton, indice) => boton.onclick = () => {
  if (indice === modo) return;
  modo = indice;
  const config = modos[modo];
  botones.forEach((b,i) => {
    b.setAttribute('aria-pressed', i === modo);
    paneles.children[i].hidden = i !== modo;
  });
  for (const control of [longitud, cantidad]) {
    control.min = config.min;
    control.max = config.max;
    control.value = config.valor;
    control.title = config.unidad + ' (' + config.min + '–' + config.max + ')';
  }
  campo('unidad').textContent = config.unidad;
  longitud.setAttribute('aria-label',config.unidad);
  mas.setAttribute('aria-label','Aumentar ' + config.unidad.toLowerCase());
  menos.setAttribute('aria-label','Reducir ' + config.unidad.toLowerCase());
  generar.lastChild.textContent = config.accion;
  actualizar();
});
generar.addEventListener('click', actualizar);
actualizar();




