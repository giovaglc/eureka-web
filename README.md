# Cervexería Eureka — 3 propostas de web

Paquete listo para publicar en **GitHub Pages** (tamén funciona abrindo `index.html` en local).

- `index.html` — portada coas 3 versións
- `dinamica-con-paseo/` — dinámica cos paseos a pantalla completa (cámara en movemento, sen zoom)
- `dinamica-sin-paseo/` — dinámica sen paseos
- `estatica/` — sen animacións
- `.nojekyll` — necesario para que GitHub Pages sirva todas as carpetas

As 3 inclúen a carta completa (143 liñas con prezos reais e alérxenos), selector de zonas con foto real e reservas por WhatsApp.

## Publicar en GitHub Pages
1. Crea un repositorio novo en github.com (nome suxerido: `eureka-web`), **sen** README nin licenza inicial.
2. Nunha terminal dentro desta carpeta:
   ```
   git init -b main
   git add .
   git commit -m "Propostas de web para Cervexería Eureka"
   git remote add origin https://github.com/TU-USUARIO/eureka-web.git
   git push -u origin main
   ```
3. En GitHub → *Settings* → *Pages* → *Build and deployment* → **Deploy from a branch** → `main` / `/ (root)` → Save.
4. En 1–2 minutos terás os enlaces:
   - `https://TU-USUARIO.github.io/eureka-web/` (portada coas 3)
   - `https://TU-USUARIO.github.io/eureka-web/dinamica-con-paseo/`
   - `https://TU-USUARIO.github.io/eureka-web/dinamica-sin-paseo/`
   - `https://TU-USUARIO.github.io/eureka-web/estatica/`
