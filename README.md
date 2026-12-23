# Demo de la plataforma de engagement de Opteamist

Demo navegable con datos de una organización ficticia de 1,200 personas.
Incluye la encuesta que ve un colaborador y el tablero de resultados por perfil.

Ninguna cifra, nombre ni comentario corresponde a una empresa real.

## Versiones

- La raíz es la versión de trabajo del demo. Los cambios nuevos se hacen aquí.
- Cada carpeta (por ejemplo, `biodist/`) es una versión fija de un demo ya compartido. Solo se actualiza a propósito, copiando la versión de trabajo.
- `developmind/`: versión fija para Pilar Espinosa (Developmind), sin el módulo de servicio interno (8 de diciembre de 2026).
- movil/: redirige al demo general, que ya trae la versión para celular. El avance con filtros cruzados usa avance.json, una base por persona sin nombres que sale de la misma corrida del generador (avance_personas.py, se corre desde la carpeta del generador). La capa para celular vive en kit/ (capa.css, capa.js, avance_capa.js) y se agrega o actualiza en cada demo con kit/capa_cliente.py. El detalle de los temas de comentarios (temas_det en datos.json) sale del generador con temas_det.py.
- developmind/360/: demo de evaluaciones 360 y 180 (Leadership for Execution™) para Coca-Cola FEMSA, con versión para computadora y teléfono.
- `cambio/`: maqueta de Opteamist Change Management for Execution™ (preparación al cambio), con lectura por rol, valor en riesgo (supuestos de beneficio que se mueven) y cómo lo vive la gente; pensada primero para celular. Datos ficticios, sin captura de datos: lo que se escribe se queda en el navegador. No está ligada desde opteam.ist (18 de diciembre de 2026).
- `cierre/`: maqueta de «Tu cierre de año» para prospectos de Opteamist: página personal por nombre (`?n=Nombre`), primero lo que lograron y aprendieron en 2026, luego una meta para el primer trimestre con su daruma (primer ojo al fijarla, segundo al lograrla) y su aterrizaje en acción, hábito e indicador. Datos ficticios, sin captura de datos: lo que se escribe se queda en el navegador; el correo y WhatsApp no envían nada. No está ligada desde opteam.ist (18 de diciembre de 2026).

## american-tower/
Demo de los formatos digitales de feedback de «The Courage to Talk» (American Tower, vía Developmind). Datos ficticios; nada se envía ni se guarda fuera del navegador. Se muestra en opteam.ist/developmind/american-tower. La lista de participantes que envía RH llega a una hoja privada en el Drive de Enrique por Apps Script (solo recibe, caduca el 13 de febrero de 2027). Caducidad: retirar a más tardar el 12 de febrero de 2027 (30 días después de la sesión del 13 y 14 de enero). Desde el 23 de diciembre de 2026: acceso solo con tarjeta personal con QR y código (sin correos), «Mi área» para los compromisos de cada director y conversaciones por agendar.
