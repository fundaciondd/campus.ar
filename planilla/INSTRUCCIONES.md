# Planilla de resultados

Recibe los datos de Circuito de Ingenio y de los cinco juegos de Misión Colmena. Se activa una sola vez.

1. En Google Drive: **Nuevo > Hojas de cálculo de Google**. Ponele un nombre, por ejemplo "Juegos · resultados".
2. En la planilla: **Extensiones > Apps Script**. Borrá lo que aparece, pegá todo el contenido de `Code.gs` y guardá.
3. **Implementar > Nueva implementación**. En el engranaje elegí **Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier persona**.
4. Tocá **Implementar** y autorizá el acceso con tu cuenta.
5. Copiá la **URL de la aplicación web**, que termina en `/exec`.
6. En GitHub, abrí `juegos/envios.js`, tocá el lápiz, pegá la dirección entre las comillas y tocá **Commit changes**.

La planilla guarda datos personales de chicos: compartila solo con quien tenga que verla. La dirección `/exec` queda a la vista en el repositorio público; permite agregar filas, no leerlas.

Si cambiás `Code.gs`: **Implementar > Administrar implementaciones > lápiz > Versión: Nueva > Implementar**. La dirección no cambia.
