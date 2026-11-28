# La Clave Argentina — tienda online

Tienda estática basada en **Commerce Layer Demo Store Core** (MIT), adaptada para cargar productos desde un archivo JSON y recibir consultas de compra por WhatsApp. La página principal conserva un catálogo, búsqueda, categorías, orden por precio, fichas de producto y carrito.

## Productos

Editá `packages/website/data/json/tienda-products.json`. El sitio genera las categorías desde los artículos del archivo.

Campos por producto:

- `id`: identificador único, sin espacios.
- `name`: nombre visible.
- `category`: categoría visible y filtro.
- `description`: descripción corta.
- `price`: número para mostrar un precio; `null` para mostrar “Consultar precio”.
- `currency`: código de moneda, normalmente `ARS`.
- `image`: URL pública opcional de imagen; si no hay imagen se muestra `icon`.
- `icon`: emoji opcional de reemplazo visual.
- `badge`, `stock`, `featured`: textos/prioridad opcionales.

Validá el JSON antes de subir cambios. Los precios, stock y envíos publicados son responsabilidad de quien edite el catálogo.

## WhatsApp

El destino se configura en `packages/website/data/json/tienda-config.json` usando `whatsappPhone` en formato internacional, solo números y sin `+`. Revisalo antes de divulgar el enlace. El carrito arma un mensaje con productos, cantidades, nombre y código postal; no cobra ni registra pedidos en un servidor.

## Publicación

GitHub Actions compila una exportación estática al actualizar `main` y la publica en GitHub Pages. El despliegue actual está configurado en:

`https://florenciaamor36-ship-it.github.io/tienda-digital-comercelayer-core/`

El dominio propio se puede conectar en GitHub Pages cuando se apruebe esta versión.

## Límites

Esta versión no incluye pagos online, inventario sincronizado, cálculo automático de envíos, panel de administración ni tracking del correo. Para no sumar costos de backend, la compra se consulta manualmente por WhatsApp.

## Licencias y créditos

Este repositorio es una adaptación de [commercelayer/demo-store-core](https://github.com/commercelayer/demo-store-core), distribuido bajo MIT. Se conserva el archivo `LICENSE` original. También se conservan los avisos de licencias de dependencias y componentes de terceros. La tienda no está afiliada a Mercado Libre ni copia su código o identidad.
