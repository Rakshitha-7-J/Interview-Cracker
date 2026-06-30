import java.util.Scanner;

public class Main{
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Tracker tracker = new Tracker();
tracker.loadFromFile(); // 🔥 add this line

        while (true) {
            System.out.println("\n--- Interview Tracker ---");
            System.out.println("1. Add Problem");
            System.out.println("2. View Problems");
            System.out.println("3. Exit");

            int choice = sc.nextInt();
            sc.nextLine(); // clear buffer

            if (choice == 1) {
                System.out.print("Enter problem name: ");
                String name = sc.nextLine();

                System.out.print("Enter difficulty (Easy/Medium/Hard): ");
                String difficulty = sc.nextLine();

                tracker.addProblem(name, difficulty);

            } else if (choice == 2) {
                tracker.showProblems();

            } else {
                System.out.println("Good luck with placements 🚀");
                break;
            }
        }
    }
}