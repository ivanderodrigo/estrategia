export const recordings = {
 "ap": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"segmento\": \"corporativo\"}\n+{\"segmento\": \"invitados\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"segmento\": \"corporativo\"}",
   "code": 0
  }
 ],
 "branchap": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"segmento\": \"corporativo\"}\n+{\"segmento\": \"invitados\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"segmento\": \"corporativo\"}",
   "code": 0
  }
 ],
 "switch": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"segmento\": \"corporativo\"}\n+{\"segmento\": \"invitados\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"segmento\": \"corporativo\"}",
   "code": 0
  }
 ],
 "access": [
  {
   "cmd": "curl -s -o /dev/null -w 'HTTP %{http_code}\\n' http://127.0.0.1:41067/erp",
   "output": "HTTP 403",
   "code": 0
  },
  {
   "cmd": "curl -s -o /dev/null -w 'Control HTTP %{http_code}\\n' http://127.0.0.1:41067/permitido",
   "output": "Control HTTP 200",
   "code": 0
  }
 ],
 "core": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"segmento\": \"corporativo\"}\n+{\"segmento\": \"invitados\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"segmento\": \"corporativo\"}",
   "code": 0
  }
 ],
 "dc": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"segmento\": \"corporativo\"}\n+{\"segmento\": \"invitados\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"segmento\": \"corporativo\"}",
   "code": 0
  }
 ],
 "radius": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"segmento\": \"corporativo\"}\n+{\"segmento\": \"invitados\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"segmento\": \"corporativo\"}",
   "code": 0
  }
 ],
 "sse": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"grupo_autorizado\": \"personal-erp\"}\n+{\"grupo_autorizado\": \"externos\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"grupo_autorizado\": \"personal-erp\"}",
   "code": 0
  }
 ],
 "ztna": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"grupo_autorizado\": \"personal-erp\"}\n+{\"grupo_autorizado\": \"externos\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"grupo_autorizado\": \"personal-erp\"}",
   "code": 0
  }
 ],
 "idp": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"grupo_autorizado\": \"personal-erp\"}\n+{\"grupo_autorizado\": \"externos\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"grupo_autorizado\": \"personal-erp\"}",
   "code": 0
  }
 ],
 "firewall": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"red_destino\": \"192.0.2.0/25\"}\n+{\"red_destino\": \"192.0.2.128/25\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"red_destino\": \"192.0.2.0/25\"}",
   "code": 0
  }
 ],
 "sdwan": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"red_destino\": \"192.0.2.0/25\"}\n+{\"red_destino\": \"192.0.2.128/25\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"red_destino\": \"192.0.2.0/25\"}",
   "code": 0
  }
 ],
 "wan": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"red_destino\": \"192.0.2.0/25\"}\n+{\"red_destino\": \"192.0.2.128/25\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"red_destino\": \"192.0.2.0/25\"}",
   "code": 0
  }
 ],
 "vpc": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"red_destino\": \"192.0.2.0/25\"}\n+{\"red_destino\": \"192.0.2.128/25\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"red_destino\": \"192.0.2.0/25\"}",
   "code": 0
  }
 ],
 "cell": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"red_destino\": \"192.0.2.0/25\"}\n+{\"red_destino\": \"192.0.2.128/25\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"red_destino\": \"192.0.2.0/25\"}",
   "code": 0
  }
 ],
 "portal": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"perfil\": \"visitantes\"}\n+{\"perfil\": \"personal\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"perfil\": \"visitantes\"}",
   "code": 0
  }
 ],
 "browser": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"perfil\": \"visitantes\"}\n+{\"perfil\": \"personal\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"perfil\": \"visitantes\"}",
   "code": 0
  }
 ],
 "waf": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"puerto_origen\": 8443}\n+{\"puerto_origen\": 443}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"puerto_origen\": 8443}",
   "code": 0
  }
 ],
 "adc": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"puerto_origen\": 8443}\n+{\"puerto_origen\": 443}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"puerto_origen\": 8443}",
   "code": 0
  }
 ],
 "dns": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"ambito\": \"sede-centro\"}\n+{\"ambito\": \"sede-norte\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"ambito\": \"sede-centro\"}",
   "code": 0
  }
 ],
 "backup": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"identidad\": \"svc-proteccion\"}\n+{\"identidad\": \"svc-inventario\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"identidad\": \"svc-proteccion\"}",
   "code": 0
  }
 ],
 "workload": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"identidad\": \"svc-proteccion\"}\n+{\"identidad\": \"svc-inventario\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"identidad\": \"svc-proteccion\"}",
   "code": 0
  }
 ],
 "ft": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"mantenimiento\": \"cerrado\"}\n+{\"mantenimiento\": \"abierto\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"mantenimiento\": \"cerrado\"}",
   "code": 0
  }
 ],
 "standby": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"mantenimiento\": \"cerrado\"}\n+{\"mantenimiento\": \"abierto\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"mantenimiento\": \"cerrado\"}",
   "code": 0
  }
 ],
 "kms": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"objeto\": \"empresa/produccion\"}\n+{\"objeto\": \"empresa/pruebas\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"objeto\": \"empresa/produccion\"}",
   "code": 0
  }
 ],
 "vault": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"objeto\": \"empresa/produccion\"}\n+{\"objeto\": \"empresa/pruebas\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"objeto\": \"empresa/produccion\"}",
   "code": 0
  }
 ],
 "dci": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"perfil_enlace\": \"DCI-A\"}\n+{\"perfil_enlace\": \"DCI-B\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"perfil_enlace\": \"DCI-A\"}",
   "code": 0
  }
 ],
 "enc1": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"perfil_enlace\": \"DCI-A\"}\n+{\"perfil_enlace\": \"DCI-B\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"perfil_enlace\": \"DCI-A\"}",
   "code": 0
  }
 ],
 "enc2": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"perfil_enlace\": \"DCI-A\"}\n+{\"perfil_enlace\": \"DCI-B\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"perfil_enlace\": \"DCI-A\"}",
   "code": 0
  }
 ],
 "mail": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"dominio\": \"empresa.example\"}\n+{\"dominio\": \"laboratorio.example\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"dominio\": \"empresa.example\"}",
   "code": 0
  }
 ],
 "soc": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "sensor": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "apianalysis": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "asset": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "probe": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "intel": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "monitor": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "paths": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "bas": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "mdr": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "policy": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"fuente\": \"sensor-planta\"}\n+{\"fuente\": \"sensor-oficina\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"fuente\": \"sensor-planta\"}",
   "code": 0
  }
 ],
 "laptop": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"grupo\": \"portatiles-gestionados\"}\n+{\"grupo\": \"dispositivos-invitados\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"grupo\": \"portatiles-gestionados\"}",
   "code": 0
  }
 ],
 "mdm": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"grupo\": \"portatiles-gestionados\"}\n+{\"grupo\": \"dispositivos-invitados\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"grupo\": \"portatiles-gestionados\"}",
   "code": 0
  }
 ],
 "scrub": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"prefijo\": \"192.0.2.0/25\"}\n+{\"prefijo\": \"192.0.2.128/25\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"prefijo\": \"192.0.2.0/25\"}",
   "code": 0
  }
 ],
 "pipeline": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"proyecto\": \"erp\"}\n+{\"proyecto\": \"intranet\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"proyecto\": \"erp\"}",
   "code": 0
  }
 ],
 "sbc": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"destino\": \"atencion-clientes\"}\n+{\"destino\": \"pruebas\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"destino\": \"atencion-clientes\"}",
   "code": 0
  }
 ],
 "pbx": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"destino\": \"atencion-clientes\"}\n+{\"destino\": \"pruebas\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"destino\": \"atencion-clientes\"}",
   "code": 0
  }
 ],
 "queue": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"destino\": \"atencion-clientes\"}\n+{\"destino\": \"pruebas\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"destino\": \"atencion-clientes\"}",
   "code": 0
  }
 ],
 "ivr": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"destino\": \"atencion-clientes\"}\n+{\"destino\": \"pruebas\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"destino\": \"atencion-clientes\"}",
   "code": 0
  }
 ],
 "agent": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"destino\": \"atencion-clientes\"}\n+{\"destino\": \"pruebas\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"destino\": \"atencion-clientes\"}",
   "code": 0
  }
 ],
 "orchestrator": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"entorno\": \"produccion\"}\n+{\"entorno\": \"desarrollo\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"entorno\": \"produccion\"}",
   "code": 0
  }
 ],
 "robot": [
  {
   "cmd": "cp pruebas.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "diff -u --label aprobado --label activo aprobado.json activo.json",
   "output": "--- aprobado\n+++ activo\n@@ -1 +1 @@\n-{\"entorno\": \"produccion\"}\n+{\"entorno\": \"desarrollo\"}",
   "code": 1
  },
  {
   "cmd": "cp aprobado.json activo.json",
   "output": "",
   "code": 0
  },
  {
   "cmd": "cmp -s aprobado.json activo.json && cat activo.json",
   "output": "{\"entorno\": \"produccion\"}",
   "code": 0
  }
 ],
 "Zscaler Internet Access/saas": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Zscaler Internet Access\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Zscaler Internet Access/dlp": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"subida\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Zscaler Internet Access\",\n  \"indicador\": \"documento restringido\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "retenido",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"retenido\"\n}",
   "code": 0
  }
 ],
 "Zscaler Private Access/private": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Zscaler Private Access\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Zscaler Private Access/denied": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Zscaler Private Access\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Zscaler Internet Access/portfolio-5": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Zscaler Internet Access\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cloudflare Gateway/saas": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cloudflare Gateway\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Cloudflare Access y Tunnel/private": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cloudflare Access y Tunnel\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Cloudflare Gateway/portfolio-4": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"consulta DNS\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cloudflare Gateway\",\n  \"indicador\": \"dominio restringido\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "bloqueado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"bloqueado\"\n}",
   "code": 0
  }
 ],
 "Prisma Access/private": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Prisma Access\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Cisco Secure Access/saas": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Secure Access\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Cisco Secure Access/private": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Secure Access\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sse\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Extreme Networks Campus/wifi": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Extreme Networks Campus\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"ap\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Extreme Networks Campus/guest": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Extreme Networks Campus\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"branchap\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Extreme Networks Campus/dhcp": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Extreme Networks Campus\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"switch\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Extreme Networks Campus/voicecall": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Extreme Networks Campus\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"switch\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "ExtremeControl/nac": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"ExtremeControl\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"radius\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Extreme SLX/eastwest": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Extreme SLX\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"dc\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cisco Catalyst Wireless/wifi": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Catalyst Wireless\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"ap\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cisco Catalyst Wireless/guest": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Catalyst Wireless\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"branchap\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cisco Catalyst Wireless/nac": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Catalyst Wireless\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"ap\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cisco Catalyst Wireless/portfolio-22": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Catalyst Wireless\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"ap\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Smart Wifi/guest": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Smart Wifi\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"portal\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Weblib Smart Wifi/portfolio-2": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Weblib Smart Wifi\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"portal\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Ericsson Enterprise Wireless Solutions/failover": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Ericsson Enterprise Wireless Solutions\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"cell\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Ericsson NetCloud Exchange SD-WAN/portfolio-42": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Ericsson NetCloud Exchange SD-WAN\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sdwan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Ciena DCI/replicate": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Ciena DCI\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"dci\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Ciena DCI/encrypted": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Ciena DCI\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"dci\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Ciena Optical Layer Encryption/portfolio-32": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Ciena Optical Layer Encryption\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"dci\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Nokia 7750 Service Router/wifi": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Nokia 7750 Service Router\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"wan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Nokia 7750 Service Router/otflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Nokia 7750 Service Router\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"wan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Nokia 7750 Service Router/voicecall": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Nokia 7750 Service Router\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"wan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Nokia 7750 SR/portfolio-33": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Nokia 7750 SR\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"wan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "ExtremeCloud SD-WAN/hybrid": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"ExtremeCloud SD-WAN\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sdwan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "ExtremeCloud SD-WAN/otflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"ExtremeCloud SD-WAN\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sdwan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "ExtremeCloud SD-WAN/portfolio-34": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"ExtremeCloud SD-WAN\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sdwan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cisco Catalyst SD-WAN/hybrid": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Catalyst SD-WAN\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sdwan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cisco Catalyst SD-WAN/otflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Catalyst SD-WAN\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sdwan\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Palo Alto Networks NGFW/wifi": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Palo Alto Networks NGFW\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Palo Alto Networks NGFW/otflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Palo Alto Networks NGFW\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Palo Alto Networks NGFW/backupflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Palo Alto Networks NGFW\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "GlobalProtect/portfolio-21": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"GlobalProtect\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Quantum Force/wifi": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Quantum Force\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Quantum Force/otflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Quantum Force\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Quantum Force/backupflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Quantum Force\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Check Point Quantum Security Gateway/portfolio-20": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Check Point Quantum Security Gateway\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cisco Secure Firewall/wifi": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Secure Firewall\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cisco Secure Firewall/otflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Secure Firewall\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cisco Secure Firewall/backupflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cisco Secure Firewall\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"firewall\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "FireMon Security Manager/rule": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"FireMon Security Manager\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"policy\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "FireMon Policy Optimizer/portfolio-14": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"FireMon Policy Optimizer\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"policy\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "BIG-IP Advanced WAF/public": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"petición HTTP\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"BIG-IP Advanced WAF\",\n  \"indicador\": \"anomalía de protocolo\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "rechazado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"waf\",\n  \"estado_final\": \"rechazado\"\n}",
   "code": 0
  }
 ],
 "BIG-IP Advanced WAF/api": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"petición API\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"BIG-IP Advanced WAF\",\n  \"indicador\": \"regla HTTP\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "rechazado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"waf\",\n  \"estado_final\": \"rechazado\"\n}",
   "code": 0
  }
 ],
 "BIG-IP Local Traffic Manager/balance": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"BIG-IP Local Traffic Manager\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"adc\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "BIG-IP LTM/portfolio-12": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"BIG-IP LTM\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"adc\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Cloudflare WAF/public": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"petición HTTP\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cloudflare WAF\",\n  \"indicador\": \"anomalía de protocolo\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "rechazado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"waf\",\n  \"estado_final\": \"rechazado\"\n}",
   "code": 0
  }
 ],
 "Cloudflare WAF/api": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"petición API\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Cloudflare WAF\",\n  \"indicador\": \"regla HTTP\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "rechazado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"waf\",\n  \"estado_final\": \"rechazado\"\n}",
   "code": 0
  }
 ],
 "Akamai API Security/apiobserve": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Akamai API Security\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"apianalysis\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Akamai API Security/portfolio-44": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Akamai API Security\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"apianalysis\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "SonarQube/sast": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"SonarQube\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"pipeline\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "SonarQube Cloud/portfolio-39": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"SonarQube Cloud\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"pipeline\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Okta con Active Directory/directory": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Okta con Active Directory\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"idp\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Okta SSO/saas": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Okta SSO\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"idp\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Okta Session Management/portfolio-8": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Okta Session Management\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"idp\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "PingFederate/saas": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"PingFederate\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"idp\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "PingFederate/directory": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"PingFederate\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"idp\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "PingOne Protect/portfolio-41": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"PingOne Protect\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"idp\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "1Password Service Accounts/secrets": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"1Password Service Accounts\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"vault\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "1Password CLI/portfolio-40": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"1Password CLI\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"vault\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Falcon Sensor/endpoint": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"endpoint\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Falcon Sensor\",\n  \"indicador\": \"alerta de comportamiento\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "aislado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"laptop\",\n  \"estado_final\": \"aislado\"\n}",
   "code": 0
  }
 ],
 "Falcon Device Control/portfolio-26": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"periférico\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Falcon Device Control\",\n  \"indicador\": \"USB restringido\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "escritura bloqueada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"laptop\",\n  \"estado_final\": \"escritura bloqueada\"\n}",
   "code": 0
  }
 ],
 "Ivanti Neurons for MDM/uem": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Ivanti Neurons for MDM\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"mdm\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Ivanti Neurons for MDM/denied": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"solicitud de sesión\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Ivanti Neurons for MDM\",\n  \"indicador\": \"identidad no autorizada\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "denegado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"mdm\",\n  \"estado_final\": \"denegado\"\n}",
   "code": 0
  }
 ],
 "Ivanti Neurons for MDM/portfolio-43": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Ivanti Neurons for MDM\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"mdm\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Menlo Remote Browser Isolation/rbi": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"navegación\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Menlo Remote Browser Isolation\",\n  \"indicador\": \"origen externo\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "aislado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"browser\",\n  \"estado_final\": \"aislado\"\n}",
   "code": 0
  }
 ],
 "Menlo Email Isolation/portfolio-45": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"enlace de correo\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Menlo Email Isolation\",\n  \"indicador\": \"origen externo\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "aislado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"browser\",\n  \"estado_final\": \"aislado\"\n}",
   "code": 0
  }
 ],
 "Vectra AI NDR/ndr": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Vectra AI NDR\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sensor\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Vectra AI/portfolio-15": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Vectra AI\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sensor\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Anomali ThreatStream/enrich": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Anomali ThreatStream\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"intel\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Anomali ThreatStream/portfolio-46": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Anomali ThreatStream\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"intel\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "LevelBlue Managed Threat Detection and Response/triage": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"LevelBlue Managed Threat Detection and Response\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"mdr\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "LevelBlue Tabletop Exercises/portfolio-29": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"LevelBlue Tabletop Exercises\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"mdr\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Falcon Next-Gen SIEM/soclogs": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Falcon Next-Gen SIEM\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"soc\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "NETSCOUT nGeniusPULSE/latency": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"NETSCOUT nGeniusPULSE\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"probe\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "NETSCOUT Arbor/ddos": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"servicio público\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"NETSCOUT Arbor\",\n  \"indicador\": \"volumen elevado\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "mitigación activa",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"scrub\",\n  \"estado_final\": \"mitigación activa\"\n}",
   "code": 0
  }
 ],
 "NETSCOUT nGenius/portfolio-30": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"NETSCOUT nGenius\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"probe\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Fortanix Data Security Manager/keys": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Fortanix Data Security Manager\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"kms\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Fortanix DSM Tokenization/token": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Fortanix DSM Tokenization\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"kms\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Fortanix DSM/portfolio-1": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Fortanix DSM\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"kms\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Certes CEP/encrypted": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Certes CEP\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"enc1\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Certes Crypto-Segmentation/portfolio-31": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Certes Crypto-Segmentation\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"enc1\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Proofpoint Email Protection/mailfilter": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"correo entrante\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Proofpoint Email Protection\",\n  \"indicador\": \"remitente sospechoso\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "cuarentena",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"mail\",\n  \"estado_final\": \"cuarentena\"\n}",
   "code": 0
  }
 ],
 "Proofpoint Email DLP/maildlp": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"correo saliente\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Proofpoint Email DLP\",\n  \"indicador\": \"documento restringido\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "retenido",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"mail\",\n  \"estado_final\": \"retenido\"\n}",
   "code": 0
  }
 ],
 "Proofpoint Essentials/portfolio-18": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"correo entrante\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Proofpoint Essentials\",\n  \"indicador\": \"identidad sospechosa\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "cuarentena",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"mail\",\n  \"estado_final\": \"cuarentena\"\n}",
   "code": 0
  }
 ],
 "Amazon VPC/hybrid": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Amazon VPC\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"vpc\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "AWS Storage Gateway y AWS Backup/backupflow": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"AWS Storage Gateway y AWS Backup\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"backup\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Amazon EKS/build": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Amazon EKS\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"workload\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "AWS Backup Restore Testing/portfolio-7": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"AWS Backup Restore Testing\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"backup\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Azure Virtual Network/hybrid": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Azure Virtual Network\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"vpc\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Azure Backup Server/restore": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Azure Backup Server\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"backup\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Azure Kubernetes Service/build": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Azure Kubernetes Service\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"workload\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Azure Backup/portfolio-6": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Azure Backup\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"backup\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Stratus ftServer/fault": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Stratus ftServer\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"ft\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Stratus ftServer/portfolio-38": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Stratus ftServer\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"ft\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Claroty xDome/inventory": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Claroty xDome\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sensor\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Claroty xDome/portfolio-13": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Claroty xDome\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"asset\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "AttackIQ Security Control Validation/validate": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"AttackIQ Security Control Validation\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"bas\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "AttackIQ Security Control Validation/portfolio-47": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"AttackIQ Security Control Validation\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"bas\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "XM Cyber Attack Path Management/exposure": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"XM Cyber Attack Path Management\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"paths\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "XM Cyber Attack Path Management/portfolio-36": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"XM Cyber Attack Path Management\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"paths\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "EfficientIP SOLIDserver DDI/wifi": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"EfficientIP SOLIDserver DDI\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"dns\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "EfficientIP SOLIDserver DDI/dr": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"EfficientIP SOLIDserver DDI\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"dns\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "EfficientIP SOLIDserver DDI/dhcp": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"EfficientIP SOLIDserver DDI\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"dns\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "DNS Firewall/portfolio-0": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"consulta DNS\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"DNS Firewall\",\n  \"indicador\": \"dominio restringido\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "bloqueado",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"dns\",\n  \"estado_final\": \"bloqueado\"\n}",
   "code": 0
  }
 ],
 "AudioCodes Mediant SBC/inbound": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"AudioCodes Mediant SBC\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sbc\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "AudioCodes Mediant SBC/portfolio-19": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"AudioCodes Mediant SBC\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"sbc\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Avaya Contact Center/inbound": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Avaya Contact Center\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"pbx\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "Avaya Experience Platform/portfolio-48": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"Avaya Experience Platform\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"queue\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "UiPath Orchestrator y Robot/rpa": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"UiPath Orchestrator y Robot\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"orchestrator\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ],
 "UiPath Orchestrator/portfolio-3": [
  {
   "cmd": "jq '{actividad, correlacion}' evento.json",
   "output": "{\n  \"actividad\": \"actividad de prueba\",\n  \"correlacion\": \"LAB-042\"\n}",
   "code": 0
  },
  {
   "cmd": "jq '{producto, indicador}' evento.json",
   "output": "{\n  \"producto\": \"UiPath Orchestrator\",\n  \"indicador\": \"señal en revisión\"\n}",
   "code": 0
  },
  {
   "cmd": "jq -r '.estado_final' evento.json",
   "output": "evidencia registrada",
   "code": 0
  },
  {
   "cmd": "jq '{correlacion, punto, estado_final}' evento.json",
   "output": "{\n  \"correlacion\": \"LAB-042\",\n  \"punto\": \"orchestrator\",\n  \"estado_final\": \"evidencia registrada\"\n}",
   "code": 0
  }
 ]
};
