import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String s = in.readLine();
        if (s == null) s = "";
        long letters = 0, digits = 0, spaces = 0, others = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')) letters++;
            else if (c >= '0' && c <= '9') digits++;
            else if (c == ' ') spaces++;
            else others++;
        }
        System.out.println(letters + " " + digits + " " + spaces + " " + others);
    }
}
