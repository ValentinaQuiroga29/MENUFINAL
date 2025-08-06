from flask import Blueprint, jsonify, request
from modelos.pedido import (
    obtener_pedidos,
    obtener_pedido_por_id,
    insertar_pedido,
    actualizar_pedido,
    eliminar_pedido,
    obtener_pedidos_por_usuario,
    cambiar_estado_pedido,
    obtener_pedidos_por_estado,
    calcular_total_pedido
)
from modelos.detalle_pedido import insertar_detalle_pedido
from datetime import datetime

pedido_rutas = Blueprint("pedido_rutas", __name__)

@pedido_rutas.route("/", methods=["GET"])
def listar_pedidos():
    return jsonify(obtener_pedidos())

@pedido_rutas.route("/usuario/<int:id_usuario>", methods=["GET"])
def listar_pedidos_usuario(id_usuario):
    return jsonify(obtener_pedidos_por_usuario(id_usuario))

@pedido_rutas.route("/estado/<estado>", methods=["GET"])
def listar_pedidos_por_estado(estado):
    return jsonify(obtener_pedidos_por_estado(estado))

@pedido_rutas.route("/<int:id_pedido>", methods=["GET"])
def get_pedido(id_pedido):
    pedido = obtener_pedido_por_id(id_pedido)
    if not pedido:
        return jsonify({"mensaje": "Pedido no encontrado"}), 404
    return jsonify(pedido)

@pedido_rutas.route("/", methods=["POST"])
def crear_pedido():
    datos = request.json
    
    # Crear el pedido
    id_cliente = datos["id_usuario"]
    fecha_pedido = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    estado = "pendiente"
    
    id_pedido = insertar_pedido(id_cliente, fecha_pedido, estado, 0)
    
    # Crear los detalles del pedido
    detalles = datos.get("detalles", [])
    for detalle in detalles:
        insertar_detalle_pedido(
            id_pedido,
            detalle["id_platillo"],
            detalle["cantidad"],
            detalle["precio_unitario"]
        )
    
    return jsonify({"mensaje": "Pedido creado", "id_pedido": id_pedido}), 201

@pedido_rutas.route("/nuevo_pedido", methods=["POST"])
def nuevo_pedido():
    try:
        datos = request.json
        
        if not datos:
            return jsonify({"error": "No se recibieron datos"}), 400
        
        # Validar datos requeridos
        if "id_cliente" not in datos:
            return jsonify({"error": "id_cliente es requerido"}), 400
        
        if "productos" not in datos or not datos["productos"]:
            return jsonify({"error": "productos es requerido y no puede estar vacío"}), 400
        
        # Crear el pedido
        id_cliente = datos["id_cliente"]
        fecha_pedido = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        estado = "esperando_confirmacion"  # Estado: esperando que el mesero confirme el pedido
        
        id_pedido = insertar_pedido(id_cliente, fecha_pedido, estado, 0)
        
        # Crear los detalles del pedido
        productos = datos.get("productos", [])
        for producto in productos:
            if "id" not in producto or "cantidad" not in producto or "precio" not in producto:
                return jsonify({"error": "Cada producto debe tener id, cantidad y precio"}), 400
            
            insertar_detalle_pedido(
                id_pedido,
                producto["id"],
                producto["cantidad"],
                producto["precio"]
            )
        
        return jsonify({
            "mensaje": "Pedido creado y enviado al mesero para confirmación", 
            "id_pedido": id_pedido
        }), 201
        
    except Exception as e:
        print(f"Error al crear pedido: {str(e)}")
        return jsonify({"error": f"Error interno del servidor: {str(e)}"}), 500

@pedido_rutas.route("/<int:id_pedido>", methods=["PUT"])
def editar_pedido(id_pedido):
    datos = request.json
    actualizar_pedido(
        id_pedido,
        datos["id_cliente"],
        datos["fecha_pedido"],
        datos["estado"]
    )
    return jsonify({"mensaje": "Pedido actualizado"})

@pedido_rutas.route("/<int:id_pedido>", methods=["DELETE"])
def borrar_pedido(id_pedido):
    eliminar_pedido(id_pedido)
    return jsonify({"mensaje": "Pedido eliminado"})

@pedido_rutas.route("/<int:id_pedido>/estado", methods=["PATCH"])
def cambiar_estado(id_pedido):
    datos = request.json
    nuevo_estado = datos.get("estado")
    
    if nuevo_estado == "confirmado_por_mesero":
        # El mesero confirma el pedido y lo envía a cocina
        cambiar_estado_pedido(id_pedido, "pendiente")  # Cambia a pendiente para cocina
        return jsonify({"mensaje": "Pedido confirmado y enviado a cocina"}), 200
    elif nuevo_estado == "enviado_a_cocina":
        # El mesero envía el pedido a cocina después de recibir el pago
        cambiar_estado_pedido(id_pedido, "pendiente")  # Cambia a pendiente para cocina
        return jsonify({"mensaje": "Pedido enviado a cocina"}), 200
    elif nuevo_estado == "completado":
        # El cocinero marca el pedido como completado
        cambiar_estado_pedido(id_pedido, "completado")
        return jsonify({"mensaje": "Pedido completado"}), 200
    elif nuevo_estado in ["pendiente", "en_preparacion", "listo", "entregado", "cancelado", "esperando_pago", "esperando_confirmacion"]:
        cambiar_estado_pedido(id_pedido, nuevo_estado)
        return jsonify({"mensaje": "Estado actualizado"}), 200
    else:
        return jsonify({"mensaje": "Estado inválido"}), 400

@pedido_rutas.route("/<int:id_pedido>/total", methods=["GET"])
def obtener_total(id_pedido):
    total = calcular_total_pedido(id_pedido)
    return jsonify({"total": total})

@pedido_rutas.route("/<int:id_pedido>/detalles", methods=["GET"])
def obtener_detalles_pedido(id_pedido):
    """Obtiene los detalles de un pedido específico"""
    from modelos.detalle_pedido import obtener_detalles_por_pedido
    
    detalles = obtener_detalles_por_pedido(id_pedido)
    if not detalles:
        return jsonify({"mensaje": "No se encontraron detalles para este pedido"}), 404
    
    return jsonify(detalles)
