import java.util.ArrayList;
import java.io.*;

class Tracker {

    ArrayList<Problem> problems = new ArrayList<>();

    // ✅ Add Problem
    void addProblem(String name, String difficulty) {
        problems.add(new Problem(name, difficulty));
        saveToFile(); // save automatically
        System.out.println("Added successfully!");
    }

    // ✅ Show Problems + Count
    void showProblems() {
        if (problems.isEmpty()) {
            System.out.println("No problems solved yet.");
            return;
        }

        int easy = 0, medium = 0, hard = 0;

        for (Problem p : problems) {
            p.display();

            if (p.difficulty.equalsIgnoreCase("Easy"))
                easy++;
            else if (p.difficulty.equalsIgnoreCase("Medium"))
                medium++;
            else if (p.difficulty.equalsIgnoreCase("Hard"))
                hard++;
        }

        System.out.println("\n--- Progress ---");
        System.out.println("Easy: " + easy);
        System.out.println("Medium: " + medium);
        System.out.println("Hard: " + hard);
    }

    // ✅ Save to File (WITH DEBUG PATH)
    void saveToFile() {
        try {
            File file = new File("problems.txt");

            // 🔥 This will show where file is saved
            System.out.println("Saving at: " + file.getAbsolutePath());

            FileWriter writer = new FileWriter(file);

            for (Problem p : problems) {
                writer.write(p.name + "," + p.difficulty + "\n");
            }

            writer.close();

        } catch (IOException e) {
            System.out.println("Error saving data");
        }
    }

    void loadFromFile() {
    try {
        File file = new File("C:\\Users\\raksh\\OneDrive\\Desktop\\InterviewTracker\\problems.txt");
        if (!file.exists()) {
            System.out.println("File not found!");
            return;
        }

        BufferedReader reader = new BufferedReader(new FileReader(file));
        String line;

        while ((line = reader.readLine()) != null) {
            System.out.println("Loading: " + line); // 🔥 debug line

            String[] parts = line.split(",");

            if (parts.length == 2) {
                problems.add(new Problem(parts[0], parts[1]));
            }
        }

        reader.close();

    } catch (IOException e) {
        System.out.println("Error loading data");
    }
}