import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

export const sendWelcomeEmail = async (toEmail, userName) => {
  await transporter.sendMail({
    from: `"UTN Films" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: "¡Bienvenido a UTN Films!",
    html: `
      <h2>Hola ${userName},</h2>
      <p>Tu cuenta en <strong>UTN Films</strong> se creó correctamente.</p>
      <p>Ya podés ingresar y administrar tu catálogo de películas.</p>
    `,
  });
};
