import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String line = new BufferedReader(new InputStreamReader(System.in)).readLine();
        int v = 0, c = 0;
        for (char ch : line.toCharArray()) {
            if (!Character.isLetter(ch)) continue;                   // digits, spaces, punctuation: neither
            if ("aeiou".indexOf(Character.toLowerCase(ch)) >= 0) v++; else c++;
        }
        System.out.println(v + " " + c);
    }
}
