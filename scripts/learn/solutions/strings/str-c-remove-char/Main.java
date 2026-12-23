import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String s = in.readLine().trim();
        char c = in.readLine().trim().charAt(0);
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < s.length(); i++)
            if (s.charAt(i) != c) out.append(s.charAt(i));
        System.out.println(out);
    }
}
