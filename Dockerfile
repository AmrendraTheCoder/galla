# Galla is a static site: nginx serves the pages and the vendored three.js.
FROM nginx:1.27-alpine
COPY index.html ledger.html /usr/share/nginx/html/
COPY vendor/ /usr/share/nginx/html/vendor/
EXPOSE 80
