package com.wastewise.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.wastewise.entity.Complaint;
import com.wastewise.repository.ComplaintRepository;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class ReportService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final ComplaintRepository complaintRepository;

    public ReportService(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    @Transactional(readOnly = true)
    public byte[] exportComplaintsCsv(String period) {
        List<Complaint> complaints = filterByPeriod(period);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (OutputStreamWriter writer = new OutputStreamWriter(out, StandardCharsets.UTF_8);
             CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT.builder()
                     .setHeader("Ticket", "Title", "Category", "Area", "Status", "Priority", "Score", "Created At", "Resolved At")
                     .build())) {

            for (Complaint c : complaints) {
                printer.printRecord(
                        c.getTicketNumber(),
                        c.getTitle(),
                        c.getCategory().getName(),
                        c.getLocation().getAreaName(),
                        c.getStatus().name(),
                        c.getPriorityLevel().name(),
                        c.getPriorityScore(),
                        c.getCreatedAt().format(DATE_FMT),
                        c.getResolvedAt() != null ? c.getResolvedAt().format(DATE_FMT) : ""
                );
            }
            printer.flush();
            return out.toByteArray();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to generate CSV report", ex);
        }
    }

    @Transactional(readOnly = true)
    public byte[] exportComplaintsPdf(String period) {
        List<Complaint> complaints = filterByPeriod(period);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        Document document = new Document(PageSize.A4.rotate());
        PdfWriter.getInstance(document, out);
        document.open();

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, new Color(22, 101, 52));
        Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);

        document.add(new Paragraph("WasteWise Municipal Waste Collection Report", titleFont));
        document.add(new Paragraph("Period: " + (period != null ? period.toUpperCase() : "ALL")
                + " | Generated: " + LocalDateTime.now().format(DATE_FMT)
                + " | Total Records: " + complaints.size(), subFont));
        document.add(Chunk.NEWLINE);

        PdfPTable table = new PdfPTable(7);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{1.4f, 2.2f, 1.5f, 1.4f, 1.2f, 1.0f, 1.5f});

        String[] headers = {"Ticket", "Title", "Category", "Area", "Status", "Priority", "Created At"};
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
        for (String h : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(h, headerFont));
            cell.setBackgroundColor(new Color(22, 163, 74));
            cell.setPadding(6);
            table.addCell(cell);
        }

        Font rowFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.BLACK);
        for (Complaint c : complaints) {
            table.addCell(new Phrase(c.getTicketNumber(), rowFont));
            table.addCell(new Phrase(c.getTitle(), rowFont));
            table.addCell(new Phrase(c.getCategory().getName(), rowFont));
            table.addCell(new Phrase(c.getLocation().getAreaName(), rowFont));
            table.addCell(new Phrase(c.getStatus().name(), rowFont));
            table.addCell(new Phrase(c.getPriorityLevel().name() + " (" + c.getPriorityScore() + ")", rowFont));
            table.addCell(new Phrase(c.getCreatedAt().format(DATE_FMT), rowFont));
        }

        document.add(table);
        document.close();
        return out.toByteArray();
    }

    private List<Complaint> filterByPeriod(String period) {
        LocalDateTime cutoff = switch (period != null ? period.toLowerCase() : "all") {
            case "daily" -> LocalDate.now().atStartOfDay();
            case "weekly" -> LocalDate.now().minusDays(7).atStartOfDay();
            case "monthly" -> LocalDate.now().minusDays(30).atStartOfDay();
            default -> LocalDateTime.of(2000, 1, 1, 0, 0);
        };
        return complaintRepository.findAll().stream()
                .filter(c -> !c.getCreatedAt().isBefore(cutoff))
                .toList();
    }
}
