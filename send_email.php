<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
 
require 'PHPMailer/Exception.php';
require 'PHPMailer/PHPMailer.php';
require 'PHPMailer/SMTP.php';
 
session_start();
 
// Validar Token CSRF
if (empty($_POST['csrf_token']) || $_POST['csrf_token'] !== $_SESSION['csrf_token']) {
    die("Acceso no autorizado.");
}
 
// URL de tu Google Apps Script (Web App) que escribe en el Google Sheets
$GOOGLE_SHEETS_URL = "https://script.google.com/macros/s/AKfycbxayQG_uJZ5-TURiZ4Yhuc6wt-HCVmd3ki_ApYVFcvVusPujYD73y79JjvedolegCYo/exec";
 
// Recibir campos del formulario
$nombre     = trim($_POST['nombre'] ?? '');
$rut        = trim($_POST['rut'] ?? '');
$email      = trim($_POST['email'] ?? '');
$fecha      = trim($_POST['fecha'] ?? '');
$direccion  = trim($_POST['direccion'] ?? '');
$apoderado  = trim($_POST['apoderado'] ?? '');
$emergencia = trim($_POST['emergencia'] ?? '');
$enfermedad = trim($_POST['enfermedad'] ?? '');
 
// Validación mínima de campos obligatorios
if ($nombre === '' || $rut === '' || $email === '' || $fecha === '' || $direccion === '' || $emergencia === '') {
    die("Faltan campos obligatorios.");
}
 
// ---------------------------------------------------------
// 1) Guardar en MySQL
// ---------------------------------------------------------
$conexion = new mysqli("localhost", "root", "", "formulario_bd");
if ($conexion->connect_error) {
    error_log("Error de conexión a la base de datos: " . $conexion->connect_error);
} else {
    $stmt = $conexion->prepare("INSERT INTO inscripciones (nombre, rut, email, fecha_nacimiento, direccion, apoderado, emergencia, enfermedad) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    if ($stmt) {
        $stmt->bind_param("ssssssss", $nombre, $rut, $email, $fecha, $direccion, $apoderado, $emergencia, $enfermedad);
        $stmt->execute();
        $stmt->close();
    } else {
        error_log("Error al preparar el INSERT: " . $conexion->error);
    }
    $conexion->close();
}
 
// ---------------------------------------------------------
// 2) Enviar los datos al Google Sheets (vía Apps Script)
// ---------------------------------------------------------
$datosSheet = [
    "nombre"     => $nombre,
    "rut"        => $rut,
    "email"      => $email,
    "fecha"      => $fecha,
    "direccion"  => $direccion,
    "apoderado"  => $apoderado,
    "emergencia" => $emergencia,
    "enfermedad" => $enfermedad,
];
 
$ch = curl_init($GOOGLE_SHEETS_URL);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($datosSheet));
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Content-Type: application/json"]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true); // Apps Script responde con un redirect, hay que seguirlo
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 15);
 
$respuestaSheet = curl_exec($ch);
$errorCurl      = curl_error($ch);
$httpCode       = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
 
if ($errorCurl) {
    error_log("Error al enviar a Google Sheets: " . $errorCurl);
} elseif ($httpCode !== 200) {
    error_log("Google Sheets respondió con código HTTP $httpCode: $respuestaSheet");
}
 
// ---------------------------------------------------------
// 3) Enviar Notificación por Correo vía Gmail SMTP
// ---------------------------------------------------------
$mail = new PHPMailer(true);
 
try {
    $mail->isSMTP();
    $mail->Host       = 'smtp.gmail.com';
    $mail->SMTPAuth   = true;
    $mail->Username   = 'maximiliano33zk@gmail.com';
    $mail->Password   = 'dmjkmkklkztbceco'; // Tu contraseña de aplicación de Google
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = 587;
    $mail->CharSet    = 'UTF-8';
 
    // Emisor, receptor y botón de responder directo al alumno
    $mail->setFrom('maximiliano33zk@gmail.com', 'Escuela Kung Fu Web');
    $mail->addAddress('maximiliano33zk@gmail.com');
    $mail->addReplyTo($email, $nombre);
 
    // Contenido del Correo
    $mail->isHTML(true);
    $mail->Subject = "🥋 Nueva Ficha de Inscripcion: $nombre";
    $mail->Body    = "
        <h2>Nueva Ficha de Inscripción - Kung Fu</h2>
        <p><strong>Nombre del Alumno:</strong> $nombre</p>
        <p><strong>RUT:</strong> $rut</p>
        <p><strong>Correo Electrónico:</strong> $email</p>
        <p><strong>Fecha de Nacimiento:</strong> $fecha</p>
        <p><strong>Dirección:</strong> $direccion</p>
        <p><strong>Apoderado:</strong> " . ($apoderado ? $apoderado : 'No aplica / Mayor de edad') . "</p>
        <p><strong>Teléfono de Emergencia:</strong> $emergencia</p>
        <p><strong>Enfermedades u Observaciones:</strong> " . ($enfermedad ? $enfermedad : 'Ninguna') . "</p>
    ";
 
    $mail->send();
} catch (Exception $e) {
    error_log("Error al enviar correo: {$mail->ErrorInfo}");
}
 
// ---------------------------------------------------------
// Pantalla de confirmación
// ---------------------------------------------------------
echo "<!DOCTYPE html>
<html lang='es'>
<head>
    <meta charset='UTF-8'>
    <title>Inscripción Exitosa</title>
    <link rel='stylesheet' href='https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css'>
    <link rel='stylesheet' href='styles.css'>
</head>
<body class='bg-dark text-white text-center py-5'>
    <div class='container'>
        <div class='card bg-secondary text-white p-4 mx-auto' style='max-width: 500px;'>
            <h2 class='text-success'>✅ ¡Inscripción Enviada!</h2>
            <p class='mt-3'>Tu solicitud ha sido registrada correctamente. El profesor se contactará contigo pronto.</p>
            <a href='inscribete.php' class='btn btn-primary mt-3'>Volver al formulario</a>
        </div>
    </div>
</body>
</html>";
 